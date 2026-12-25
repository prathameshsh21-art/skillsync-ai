package com.skillsync.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillsync.backend.DTO.skillgap.GenerateLearningPlanRequest;
import com.skillsync.backend.DTO.skillgap.LearningPlanResponse;
import com.skillsync.backend.DTO.skillgap.LearningTaskDto;
import com.skillsync.backend.DTO.skillgap.UpdateLearningTaskStatusRequest;
import com.skillsync.backend.ai.AiProviderException;
import com.skillsync.backend.ai.AiProviderRouter;
import com.skillsync.backend.ai.AiRequest;
import com.skillsync.backend.ai.AiResult;
import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.entity.LearningDifficulty;
import com.skillsync.backend.entity.LearningPlan;
import com.skillsync.backend.entity.LearningTask;
import com.skillsync.backend.entity.LearningTaskStatus;
import com.skillsync.backend.entity.SkillGapAnalysis;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.LearningPlanRepository;
import com.skillsync.backend.repository.LearningTaskRepository;
import com.skillsync.backend.repository.SkillGapAnalysisRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class LearningPlanService {

    private static final Logger log = LoggerFactory.getLogger(LearningPlanService.class);
    private static final String LEARNING_DISCLAIMER =
            "AI-suggested learning roadmap for self-paced preparation. Task completion reflects user-reported progress, not verified skill acquisition or credentials.";

    private final LearningPlanRepository learningPlanRepository;
    private final LearningTaskRepository learningTaskRepository;
    private final SkillGapAnalysisRepository skillGapAnalysisRepository;
    private final CandidateRepository candidateRepository;
    private final AiProviderRouter aiProviderRouter;
    private final ObjectMapper objectMapper;

    public LearningPlanService(LearningPlanRepository learningPlanRepository,
                               LearningTaskRepository learningTaskRepository,
                               SkillGapAnalysisRepository skillGapAnalysisRepository,
                               CandidateRepository candidateRepository,
                               AiProviderRouter aiProviderRouter,
                               ObjectMapper objectMapper) {
        this.learningPlanRepository = learningPlanRepository;
        this.learningTaskRepository = learningTaskRepository;
        this.skillGapAnalysisRepository = skillGapAnalysisRepository;
        this.candidateRepository = candidateRepository;
        this.aiProviderRouter = aiProviderRouter;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public LearningPlanResponse generatePlan(User user, GenerateLearningPlanRequest request) {
        User authenticatedUser = requireUser(user);
        SkillGapAnalysis analysis = skillGapAnalysisRepository
                .findByIdAndCandidateUserId(request.getSkillGapAnalysisId(), authenticatedUser.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Skill gap analysis not found."));

        String focusMode = request.getFocusMode() != null && !request.getFocusMode().isBlank()
                ? request.getFocusMode().trim().toUpperCase(Locale.ROOT)
                : "ALL";

        String systemInstruction = """
                You are SkillSync AI, a practical technical learning coach.
                CRITICAL RULES:
                1. Respond with ONLY valid JSON matching the exact schema requested. No markdown fences, no commentary.
                2. Organize 5 to 8 tasks in a clear progression from BEGINNER to INTERMEDIATE to ADVANCED.
                3. Each task MUST directly address a real skill gap from the provided analysis and explain gapConnectionReason.
                4. Each task MUST include a concrete practicalProjectOrExercise and a realistic milestoneLabel (e.g. "Week 1 Milestone").
                5. Treat these strictly as study recommendations, never claiming verified credentials or completed courses.
                """;

        String userPrompt = "Target Career Role: " + analysis.getTargetRole() + "\n"
                + "Focus Mode: " + focusMode + "\n"
                + "Missing Skills JSON: " + analysis.getMissingSkillsJson() + "\n"
                + "Underdeveloped Skills JSON: " + analysis.getUnderdevelopedSkillsJson() + "\n"
                + """
                Return JSON with this exact schema:
                {
                  "title": "Personalized Roadmap for <Target Role>",
                  "overview": "2-sentence summary of the learning progression.",
                  "tasks": [
                    {
                      "stepOrder": 1,
                      "title": "Topic title",
                      "skillGapAddressed": "Exact missing or underdeveloped skill",
                      "gapConnectionReason": "How this topic closes the identified gap",
                      "difficultyLevel": "BEGINNER",
                      "milestoneLabel": "Week 1 Milestone",
                      "practicalProjectOrExercise": "Hands-on exercise or mini-project to practice"
                    }
                  ]
                }
                """;

        AiResult aiResult;
        try {
            aiResult = aiProviderRouter.generate(new AiRequest(systemInstruction, List.of(), userPrompt, 0.3, 2800));
        } catch (AiProviderException e) {
            log.warn("AI provider failed during learning plan generation provider={} errorType={}", e.getProvider(), e.getErrorType());
            throw new ResponseStatusException(e.toHttpStatus(), e.getMessage(), e);
        }

        String rawContent = aiResult != null ? aiResult.getContent() : null;
        if (rawContent == null || rawContent.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "AI learning roadmap returned an empty response. Please try again."
            );
        }

        ParsedPlan parsed = parseAndValidate(rawContent);

        LearningPlan plan = new LearningPlan();
        plan.setCandidate(analysis.getCandidate());
        plan.setSkillGapAnalysis(analysis);
        plan.setTitle(truncate(parsed.title, 200));
        plan.setTargetRole(analysis.getTargetRole());
        plan.setOverview(truncate(parsed.overview, 1500));
        plan.setDisclaimer(LEARNING_DISCLAIMER);
        plan.setAiProvider(aiResult.getProvider() != null ? aiResult.getProvider() : "unknown");
        plan.setAiModel(aiResult.getModel() != null ? aiResult.getModel() : "unknown");
        plan.setFallbackUsed(aiResult.isFallbackUsed());

        List<LearningTask> taskEntities = new ArrayList<>();
        int index = 1;
        for (ParsedTask t : parsed.tasks) {
            LearningTask task = new LearningTask();
            task.setLearningPlan(plan);
            task.setStepOrder(t.stepOrder != null && t.stepOrder > 0 ? t.stepOrder : index);
            task.setTitle(truncate(t.title, 200));
            task.setSkillGapAddressed(truncate(t.skillGapAddressed, 150));
            task.setGapConnectionReason(truncate(t.gapConnectionReason, 800));
            task.setDifficultyLevel(t.difficultyLevel);
            task.setMilestoneLabel(truncate(t.milestoneLabel, 120));
            task.setPracticalProjectOrExercise(truncate(t.practicalProjectOrExercise, 1000));
            task.setStatus(LearningTaskStatus.NOT_STARTED);
            taskEntities.add(task);
            index++;
        }
        plan.setTasks(taskEntities);

        LearningPlan saved = learningPlanRepository.save(plan);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<LearningPlanResponse> listPlans(User user) {
        User authenticatedUser = requireUser(user);
        return candidateRepository.findByUser(authenticatedUser)
                .map(candidate -> learningPlanRepository.findByCandidateOrderByCreatedAtDesc(candidate)
                        .stream()
                        .map(this::toResponse)
                        .collect(Collectors.toList()))
                .orElseGet(List::of);
    }

    @Transactional(readOnly = true)
    public LearningPlanResponse getPlan(User user, Long planId) {
        User authenticatedUser = requireUser(user);
        LearningPlan plan = learningPlanRepository.findByIdAndCandidateUserId(planId, authenticatedUser.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Learning plan not found."));
        return toResponse(plan);
    }

    @Transactional
    public LearningPlanResponse updateTaskStatus(User user, Long taskId, UpdateLearningTaskStatusRequest request) {
        User authenticatedUser = requireUser(user);
        LearningTask task = learningTaskRepository.findByIdAndLearningPlanCandidateUserId(taskId, authenticatedUser.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Learning task not found."));

        task.setStatus(request.getStatus());
        learningTaskRepository.save(task);

        LearningPlan plan = task.getLearningPlan();
        return toResponse(plan);
    }

    @Transactional
    public void deletePlan(User user, Long planId) {
        User authenticatedUser = requireUser(user);
        LearningPlan plan = learningPlanRepository.findByIdAndCandidateUserId(planId, authenticatedUser.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Learning plan not found."));
        learningPlanRepository.delete(plan);
    }

    public LearningPlanResponse toResponse(LearningPlan plan) {
        LearningPlanResponse dto = new LearningPlanResponse();
        dto.setId(plan.getId());
        dto.setSkillGapAnalysisId(plan.getSkillGapAnalysis() != null ? plan.getSkillGapAnalysis().getId() : null);
        dto.setTitle(plan.getTitle());
        dto.setTargetRole(plan.getTargetRole());
        dto.setOverview(plan.getOverview());
        dto.setDisclaimer(plan.getDisclaimer());
        dto.setAiProvider(plan.getAiProvider());
        dto.setAiModel(plan.getAiModel());
        dto.setFallbackUsed(plan.isFallbackUsed());
        dto.setCreatedAt(plan.getCreatedAt());
        dto.setUpdatedAt(plan.getUpdatedAt());

        List<LearningTaskDto> taskDtos = new ArrayList<>();
        int notStarted = 0;
        int inProgress = 0;
        int completed = 0;

        for (LearningTask task : plan.getTasks()) {
            LearningTaskDto tDto = new LearningTaskDto();
            tDto.setId(task.getId());
            tDto.setStepOrder(task.getStepOrder());
            tDto.setTitle(task.getTitle());
            tDto.setSkillGapAddressed(task.getSkillGapAddressed());
            tDto.setGapConnectionReason(task.getGapConnectionReason());
            tDto.setDifficultyLevel(task.getDifficultyLevel());
            tDto.setMilestoneLabel(task.getMilestoneLabel());
            tDto.setPracticalProjectOrExercise(task.getPracticalProjectOrExercise());
            tDto.setStatus(task.getStatus());
            tDto.setUpdatedAt(task.getUpdatedAt());
            taskDtos.add(tDto);

            if (task.getStatus() == LearningTaskStatus.COMPLETED) {
                completed++;
            } else if (task.getStatus() == LearningTaskStatus.IN_PROGRESS) {
                inProgress++;
            } else {
                notStarted++;
            }
        }

        int total = taskDtos.size();
        int percent = total > 0 ? Math.round((completed * 100.0f) / total) : 0;

        dto.setTasks(taskDtos);
        dto.setTotalTasks(total);
        dto.setNotStartedTasks(notStarted);
        dto.setInProgressTasks(inProgress);
        dto.setCompletedTasks(completed);
        dto.setCompletionPercent(percent);
        return dto;
    }

    private ParsedPlan parseAndValidate(String rawContent) {
        String cleaned = stripCodeFences(rawContent);
        JsonNode root;
        try {
            root = objectMapper.readTree(cleaned);
        } catch (Exception e) {
            log.warn("AI learning plan returned non-JSON output");
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI returned malformed learning plan JSON. Please try again.");
        }

        if (root == null || !root.isObject()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI learning plan response must be a JSON object.");
        }

        String title = requireText(root, "title", "AI learning plan is missing title.");
        String overview = requireText(root, "overview", "AI learning plan is missing overview.");

        JsonNode tasksNode = root.get("tasks");
        if (tasksNode == null || !tasksNode.isArray() || tasksNode.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI learning plan must include a non-empty tasks array.");
        }

        List<ParsedTask> tasks = new ArrayList<>();
        for (JsonNode item : tasksNode) {
            if (!item.isObject()) {
                continue;
            }
            String taskTitle = requireText(item, "title", "Learning task is missing title.");
            String skillGapAddressed = requireText(item, "skillGapAddressed", "Learning task is missing skillGapAddressed.");
            String gapConnectionReason = requireText(item, "gapConnectionReason", "Learning task is missing gapConnectionReason.");
            String milestoneLabel = requireText(item, "milestoneLabel", "Learning task is missing milestoneLabel.");
            String project = requireText(item, "practicalProjectOrExercise", "Learning task is missing practicalProjectOrExercise.");
            LearningDifficulty difficulty = parseDifficulty(optionalText(item, "difficultyLevel"));

            ParsedTask pt = new ParsedTask();
            pt.stepOrder = item.has("stepOrder") && item.get("stepOrder").isInt() ? item.get("stepOrder").asInt() : null;
            pt.title = taskTitle;
            pt.skillGapAddressed = skillGapAddressed;
            pt.gapConnectionReason = gapConnectionReason;
            pt.milestoneLabel = milestoneLabel;
            pt.practicalProjectOrExercise = project;
            pt.difficultyLevel = difficulty;
            tasks.add(pt);
        }

        if (tasks.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI learning plan did not contain valid tasks.");
        }

        ParsedPlan parsed = new ParsedPlan();
        parsed.title = title;
        parsed.overview = overview;
        parsed.tasks = tasks;
        return parsed;
    }

    private LearningDifficulty parseDifficulty(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Learning task is missing difficultyLevel.");
        }
        try {
            return LearningDifficulty.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Invalid learning task difficultyLevel: " + raw);
        }
    }

    private String requireText(JsonNode node, String field, String errorMessage) {
        String text = optionalText(node, field);
        if (text == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, errorMessage);
        }
        return text;
    }

    private String optionalText(JsonNode node, String field) {
        JsonNode val = node.get(field);
        if (val != null && val.isTextual() && !val.asText().isBlank()) {
            return val.asText().trim();
        }
        return null;
    }

    private String stripCodeFences(String raw) {
        String trimmed = raw.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            if (firstNewline > 0) {
                trimmed = trimmed.substring(firstNewline + 1);
            }
            if (trimmed.endsWith("```")) {
                trimmed = trimmed.substring(0, trimmed.length() - 3);
            }
        }
        return trimmed.trim();
    }

    private String truncate(String value, int maxLen) {
        if (value == null) {
            return "";
        }
        return value.length() > maxLen ? value.substring(0, maxLen) : value;
    }

    private User requireUser(User user) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User is not authenticated.");
        }
        return user;
    }

    private static class ParsedPlan {
        String title;
        String overview;
        List<ParsedTask> tasks;
    }

    private static class ParsedTask {
        Integer stepOrder;
        String title;
        String skillGapAddressed;
        String gapConnectionReason;
        LearningDifficulty difficultyLevel;
        String milestoneLabel;
        String practicalProjectOrExercise;
    }
}
