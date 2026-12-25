package com.skillsync.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillsync.backend.DTO.chat.*;
import com.skillsync.backend.ai.AiProviderException;
import com.skillsync.backend.ai.AiProviderRouter;
import com.skillsync.backend.ai.AiRequest;
import com.skillsync.backend.ai.AiResult;
import com.skillsync.backend.entity.*;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.ConversationMessageRepository;
import com.skillsync.backend.repository.ConversationRepository;
import com.skillsync.backend.repository.LearningPlanRepository;
import com.skillsync.backend.repository.LearningTaskRepository;
import com.skillsync.backend.repository.SkillGapAnalysisRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ChatService {

    public static final String TYPE_GENERAL = "GENERAL";
    public static final String TYPE_LEARNING_MENTOR = "LEARNING_MENTOR";

    public static final String STAGE_ASK_PROFICIENCY = "ASK_PROFICIENCY";
    public static final String STAGE_ASK_LANGUAGE = "ASK_LANGUAGE";
    public static final String STAGE_RECOMMEND_RESOURCES = "RECOMMEND_RESOURCES";
    public static final String STAGE_READY = "READY";

    private final ConversationRepository conversationRepository;
    private final ConversationMessageRepository messageRepository;
    private final CandidateRepository candidateRepository;
    private final AiProviderRouter aiProviderRouter;
    private final SkillGapAnalysisRepository skillGapAnalysisRepository;
    private final LearningPlanRepository learningPlanRepository;
    private final LearningTaskRepository learningTaskRepository;
    private final LearningResourceCatalogue resourceCatalogue;
    private final ObjectMapper objectMapper;

    public ChatService(ConversationRepository conversationRepository,
                       ConversationMessageRepository messageRepository,
                       CandidateRepository candidateRepository,
                       AiProviderRouter aiProviderRouter,
                       SkillGapAnalysisRepository skillGapAnalysisRepository,
                       LearningPlanRepository learningPlanRepository,
                       LearningTaskRepository learningTaskRepository,
                       LearningResourceCatalogue resourceCatalogue,
                       ObjectMapper objectMapper) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.candidateRepository = candidateRepository;
        this.aiProviderRouter = aiProviderRouter;
        this.skillGapAnalysisRepository = skillGapAnalysisRepository;
        this.learningPlanRepository = learningPlanRepository;
        this.learningTaskRepository = learningTaskRepository;
        this.resourceCatalogue = resourceCatalogue;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> getUserConversations(User user) {
        List<Conversation> conversations = conversationRepository.findByUserOrderByUpdatedAtDesc(user);
        return conversations.stream().map(conv -> {
            String preview = "";
            List<ConversationMessage> messages = messageRepository.findByConversationOrderBySequenceNumberAsc(conv);
            if (!messages.isEmpty()) {
                ConversationMessage lastMsg = messages.get(messages.size() - 1);
                preview = lastMsg.getContent();
                if (preview.length() > 60) {
                    preview = preview.substring(0, 57) + "...";
                }
            }
            return new ConversationResponse(
                    conv.getId(),
                    conv.getTitle(),
                    conv.getStatus(),
                    preview,
                    conv.getCreatedAt(),
                    conv.getUpdatedAt()
            );
        }).collect(Collectors.toList());
    }

    @Transactional
    public ConversationDetailResponse createConversation(User user, CreateConversationRequest request) {
        LearningMentorContextRequest mentorReq = request.getMentorContext();
        boolean isMentor = mentorReq != null && mentorReq.getSkillName() != null && !mentorReq.getSkillName().isBlank();

        String title = request.getTitle();
        if (title == null || title.trim().isEmpty()) {
            if (isMentor) {
                title = buildMentorTitle(mentorReq);
            } else if (request.getInitialMessage() != null && !request.getInitialMessage().trim().isEmpty()) {
                title = generateTitleFromMessage(request.getInitialMessage());
            } else {
                title = "New Career Chat";
            }
        }

        Conversation conversation = new Conversation(user, title);

        if (isMentor) {
            validateMentorOwnership(user, mentorReq);
            conversation.setConversationType(TYPE_LEARNING_MENTOR);
            conversation.setMentorSkill(truncate(mentorReq.getSkillName().trim(), 160));
            conversation.setMentorTargetRole(truncate(
                    mentorReq.getTargetRole() != null ? mentorReq.getTargetRole().trim() : "", 160));
            conversation.setMentorProficiency(null); // Always ask user; never assume from resume/score
            conversation.setMentorLanguage(null);
            conversation.setMentorStage(STAGE_ASK_PROFICIENCY);
            conversation.setMentorContextJson(writeContextJson(mentorReq));
        } else {
            conversation.setConversationType(TYPE_GENERAL);
        }

        conversation = conversationRepository.save(conversation);

        List<MessageResponse> messageResponses = new ArrayList<>();

        if (request.getInitialMessage() != null && !request.getInitialMessage().trim().isEmpty()) {
            processUserMessage(user, conversation, request.getInitialMessage().trim());
            List<ConversationMessage> msgs = messageRepository.findByConversationOrderBySequenceNumberAsc(conversation);
            for (ConversationMessage m : msgs) {
                messageResponses.add(new MessageResponse(
                        m.getId(),
                        m.getSender().name(),
                        m.getContent(),
                        m.getSequenceNumber(),
                        m.getTimestamp()
                ));
            }
        }

        return toDetailResponse(conversation, messageResponses);
    }

    @Transactional(readOnly = true)
    public ConversationDetailResponse getConversation(User user, Long conversationId) {
        Conversation conversation = conversationRepository.findByIdAndUser(conversationId, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found or access denied"));

        List<ConversationMessage> messages = messageRepository.findByConversationOrderBySequenceNumberAsc(conversation);

        List<MessageResponse> messageResponses = messages.stream().map(m -> new MessageResponse(
                m.getId(),
                m.getSender().name(),
                m.getContent(),
                m.getSequenceNumber(),
                m.getTimestamp()
        )).collect(Collectors.toList());

        return toDetailResponse(conversation, messageResponses);
    }

    @Transactional
    public MessageResponse sendMessage(User user, Long conversationId, SendMessageRequest request) {
        Conversation conversation = conversationRepository.findByIdAndUser(conversationId, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found or access denied"));

        return processUserMessage(user, conversation, request.getMessage().trim());
    }

    @Transactional
    public void deleteConversation(User user, Long conversationId) {
        Conversation conversation = conversationRepository.findByIdAndUser(conversationId, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found or access denied"));

        conversationRepository.delete(conversation);
    }

    private MessageResponse processUserMessage(User user, Conversation conversation, String userMessageText) {
        List<ConversationMessage> existingMessages = messageRepository.findByConversationOrderBySequenceNumberAsc(conversation);
        int nextSeq = existingMessages.size() + 1;

        if (("New Career Chat".equalsIgnoreCase(conversation.getTitle()) || "New Conversation".equalsIgnoreCase(conversation.getTitle()))
                && existingMessages.isEmpty()) {
            conversation.setTitle(generateTitleFromMessage(userMessageText));
        }

        ConversationMessage userMsg = new ConversationMessage(conversation, MessageSender.USER, userMessageText, nextSeq);
        messageRepository.save(userMsg);

        if (TYPE_LEARNING_MENTOR.equalsIgnoreCase(conversation.getConversationType())) {
            return processMentorMessage(user, conversation, existingMessages, userMessageText, nextSeq);
        }

        // Standard general chatbot flow (unchanged)
        List<AiRequest.ChatTurn> historyTurns = buildHistoryTurns(existingMessages);
        String systemInstruction = buildSystemInstruction(user);

        AiResult aiResult;
        try {
            aiResult = aiProviderRouter.generate(new AiRequest(systemInstruction, historyTurns, userMessageText));
        } catch (AiProviderException e) {
            throw new ResponseStatusException(e.toHttpStatus(), e.getMessage(), e);
        }

        String aiResponseText = aiResult != null ? aiResult.getContent() : null;
        if (aiResponseText == null || aiResponseText.trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "The AI service returned an empty response. Please try again."
            );
        }

        return saveAiReply(conversation, aiResponseText, nextSeq + 1, aiResult.getProvider(), aiResult.isFallbackUsed());
    }

    private MessageResponse processMentorMessage(User user,
                                                 Conversation conversation,
                                                 List<ConversationMessage> existingMessages,
                                                 String userMessageText,
                                                 int nextSeq) {
        String skill = conversation.getMentorSkill() != null && !conversation.getMentorSkill().isBlank()
                ? conversation.getMentorSkill()
                : "this skill";
        String targetRole = conversation.getMentorTargetRole() != null && !conversation.getMentorTargetRole().isBlank()
                ? conversation.getMentorTargetRole()
                : "your target role";

        String detectedProficiency = detectProficiency(userMessageText);
        String detectedLanguage = detectLanguage(userMessageText);

        boolean stageChangedToRecommend = false;
        String currentStage = conversation.getMentorStage() != null ? conversation.getMentorStage() : STAGE_ASK_PROFICIENCY;

        // Allow updating proficiency or language mid-conversation
        if (detectedProficiency != null && (conversation.getMentorProficiency() == null
                || isExplicitLevelChange(userMessageText, currentStage))) {
            conversation.setMentorProficiency(detectedProficiency);
            if (conversation.getMentorLanguage() == null) {
                conversation.setMentorStage(STAGE_ASK_LANGUAGE);
                currentStage = STAGE_ASK_LANGUAGE;
            } else {
                conversation.setMentorStage(STAGE_RECOMMEND_RESOURCES);
                currentStage = STAGE_RECOMMEND_RESOURCES;
                stageChangedToRecommend = true;
            }
        } else if (detectedLanguage != null && conversation.getMentorProficiency() != null) {
            conversation.setMentorLanguage(detectedLanguage);
            conversation.setMentorStage(STAGE_RECOMMEND_RESOURCES);
            currentStage = STAGE_RECOMMEND_RESOURCES;
            stageChangedToRecommend = true;
        }

        // Step A — Always confirm proficiency level before asking language
        if (conversation.getMentorProficiency() == null) {
            conversation.setMentorStage(STAGE_ASK_PROFICIENCY);
            String promptReply = "Before we begin learning **" + skill + "**, how would you describe your current knowledge?\n\n"
                    + "Please choose one of the options below (or describe it in your own words):\n"
                    + "- **Beginner** — I am completely new to this.\n"
                    + "- **Intermediate** — I know the basics and have some practical experience.\n"
                    + "- **Advanced** — I understand the concepts and have worked with them.";
            return saveAiReply(conversation, promptReply, nextSeq + 1, "skillsync-mentor", false);
        }

        // Step B — Ask preferred learning language after proficiency is confirmed
        if (conversation.getMentorLanguage() == null) {
            conversation.setMentorStage(STAGE_ASK_LANGUAGE);
            String langReply = "Got it — we'll plan **" + skill + "** for **" + targetRole + "** at the **"
                    + formatProficiency(conversation.getMentorProficiency()) + "** level.\n\n"
                    + "Which language would you prefer for learning **" + skill + "**?\n"
                    + "- **English**\n"
                    + "- **Hindi**\n"
                    + "- **Kannada**\n\n"
                    + "You can select an option below or type another language.";
            return saveAiReply(conversation, langReply, nextSeq + 1, "skillsync-mentor", false);
        }

        // Step C — Recommend verified YouTube resources based on skill, proficiency, and language
        if (stageChangedToRecommend || STAGE_RECOMMEND_RESOURCES.equals(currentStage)) {
            String proficiency = conversation.getMentorProficiency();
            String language = conversation.getMentorLanguage();

            List<LearningResourceCatalogue.ResourceEntry> verifiedResources =
                    resourceCatalogue.findResources(skill, proficiency, language);

            if (verifiedResources.isEmpty()) {
                List<String> availableLangs = resourceCatalogue.findAvailableLanguages(skill, proficiency);
                String altText = String.join(", ", availableLangs);
                conversation.setMentorStage(STAGE_ASK_LANGUAGE);
                String honestFallback = "I checked SkillSync's verified YouTube resource catalogue, and I do not currently have a verified **"
                        + language + "** resource for **" + skill + "** at the **" + formatProficiency(proficiency) + "** level.\n\n"
                        + "I won't switch your language automatically or invent unverified links. "
                        + "Would you like to continue with **English** (or another available language: **" + altText + "**)?";
                return saveAiReply(conversation, honestFallback, nextSeq + 1, "skillsync-mentor", false);
            }

            conversation.setMentorStage(STAGE_READY);
            String formattedResources = resourceCatalogue.formatResourcesMarkdown(verifiedResources);
            String systemInstruction = buildMentorSystemInstruction(user, conversation, formattedResources);
            List<AiRequest.ChatTurn> historyTurns = buildHistoryTurns(existingMessages);

            String aiPrompt = "The learner selected proficiency=" + proficiency
                    + " and language=" + language + " for " + skill + " (target role: " + targetRole + "). "
                    + "Present a short, encouraging learning plan tailored to their level and include ONLY the verified YouTube channels listed in the system prompt with exact clickable markdown links. "
                    + "Remember: never fabricate channel names, playlists, video titles, or URLs. User message: " + userMessageText;

            AiResult aiResult;
            try {
                aiResult = aiProviderRouter.generate(new AiRequest(systemInstruction, historyTurns, aiPrompt));
            } catch (AiProviderException e) {
                throw new ResponseStatusException(e.toHttpStatus(), e.getMessage(), e);
            }

            String aiResponseText = aiResult != null ? aiResult.getContent() : null;
            if (aiResponseText == null || aiResponseText.trim().isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "The AI service returned an empty response. Please try again."
                );
            }

            // Guarantee exact verified resource links are present even if an AI provider omits them
            if (!aiResponseText.contains("https://www.youtube.com/")) {
                aiResponseText = aiResponseText.trim() + "\n\n### Verified YouTube Channels (" + language + ")\n" + formattedResources;
            }

            return saveAiReply(conversation, aiResponseText, nextSeq + 1, aiResult.getProvider(), aiResult.isFallbackUsed());
        }

        // Ongoing mentor Q&A with full remembered context
        List<LearningResourceCatalogue.ResourceEntry> activeResources = resourceCatalogue.findResources(
                skill, conversation.getMentorProficiency(), conversation.getMentorLanguage());
        String resourcesMd = activeResources.isEmpty() ? "" : resourceCatalogue.formatResourcesMarkdown(activeResources);
        String systemInstruction = buildMentorSystemInstruction(user, conversation, resourcesMd);
        List<AiRequest.ChatTurn> historyTurns = buildHistoryTurns(existingMessages);

        AiResult aiResult;
        try {
            aiResult = aiProviderRouter.generate(new AiRequest(systemInstruction, historyTurns, userMessageText));
        } catch (AiProviderException e) {
            throw new ResponseStatusException(e.toHttpStatus(), e.getMessage(), e);
        }

        String aiResponseText = aiResult != null ? aiResult.getContent() : null;
        if (aiResponseText == null || aiResponseText.trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "The AI service returned an empty response. Please try again."
            );
        }

        return saveAiReply(conversation, aiResponseText, nextSeq + 1, aiResult.getProvider(), aiResult.isFallbackUsed());
    }

    private MessageResponse saveAiReply(Conversation conversation,
                                        String content,
                                        int sequenceNumber,
                                        String provider,
                                        boolean fallbackUsed) {
        ConversationMessage aiMsg = new ConversationMessage(conversation, MessageSender.AI, content, sequenceNumber);
        aiMsg = messageRepository.save(aiMsg);

        conversation.setUpdatedAt(LocalDateTime.now());
        conversationRepository.save(conversation);

        return new MessageResponse(
                aiMsg.getId(),
                aiMsg.getSender().name(),
                aiMsg.getContent(),
                aiMsg.getSequenceNumber(),
                aiMsg.getTimestamp(),
                provider,
                fallbackUsed
        );
    }

    private List<AiRequest.ChatTurn> buildHistoryTurns(List<ConversationMessage> existingMessages) {
        List<AiRequest.ChatTurn> historyTurns = new ArrayList<>();
        int startIndex = Math.max(0, existingMessages.size() - 12);
        for (int i = startIndex; i < existingMessages.size(); i++) {
            ConversationMessage m = existingMessages.get(i);
            historyTurns.add(new AiRequest.ChatTurn(
                    m.getSender() == MessageSender.AI ? "model" : "user",
                    m.getContent()
            ));
        }
        return historyTurns;
    }

    private void validateMentorOwnership(User user, LearningMentorContextRequest req) {
        if (req.getSkillGapAnalysisId() != null) {
            skillGapAnalysisRepository.findByIdAndCandidateUserId(req.getSkillGapAnalysisId(), user.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Skill gap analysis not found."));
        }
        if (req.getLearningPlanId() != null) {
            learningPlanRepository.findByIdAndCandidateUserId(req.getLearningPlanId(), user.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Learning plan not found."));
        }
        if (req.getLearningTaskId() != null) {
            learningTaskRepository.findByIdAndLearningPlanCandidateUserId(req.getLearningTaskId(), user.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Learning task not found."));
        }
    }

    private ConversationDetailResponse toDetailResponse(Conversation conversation, List<MessageResponse> messages) {
        LearningMentorContextResponse mentorResp = null;
        if (TYPE_LEARNING_MENTOR.equalsIgnoreCase(conversation.getConversationType())) {
            mentorResp = new LearningMentorContextResponse();
            LearningMentorContextRequest stored = readContextJson(conversation.getMentorContextJson());
            if (stored != null) {
                mentorResp.setSourceType(stored.getSourceType());
                mentorResp.setSkillName(stored.getSkillName());
                mentorResp.setTargetRole(stored.getTargetRole());
                mentorResp.setPriority(stored.getPriority());
                mentorResp.setWhyItMatters(stored.getWhyItMatters());
                mentorResp.setCurrentProficiency(stored.getCurrentProficiency());
                mentorResp.setTargetProficiency(stored.getTargetProficiency());
                mentorResp.setSkillGapAnalysisId(stored.getSkillGapAnalysisId());
                mentorResp.setLearningPlanId(stored.getLearningPlanId());
                mentorResp.setLearningTaskId(stored.getLearningTaskId());
                mentorResp.setTaskTitle(stored.getTaskTitle());
                mentorResp.setDifficultyLevel(stored.getDifficultyLevel());
                mentorResp.setMilestoneLabel(stored.getMilestoneLabel());
                mentorResp.setPracticalProjectOrExercise(stored.getPracticalProjectOrExercise());
                mentorResp.setGapAddressed(stored.getGapAddressed());
            } else {
                mentorResp.setSkillName(conversation.getMentorSkill());
                mentorResp.setTargetRole(conversation.getMentorTargetRole());
            }
            mentorResp.setSelectedProficiency(conversation.getMentorProficiency());
            mentorResp.setPreferredLanguage(conversation.getMentorLanguage());
            mentorResp.setMentorStage(conversation.getMentorStage());

            List<String> avail = resourceCatalogue.findAvailableLanguages(
                    conversation.getMentorSkill(), conversation.getMentorProficiency());
            mentorResp.setAvailableLanguages(avail);
            boolean fallbackNeeded = conversation.getMentorLanguage() != null
                    && resourceCatalogue.findResources(
                            conversation.getMentorSkill(),
                            conversation.getMentorProficiency(),
                            conversation.getMentorLanguage()).isEmpty();
            mentorResp.setLanguageFallbackOffered(fallbackNeeded);
        }

        return new ConversationDetailResponse(
                conversation.getId(),
                conversation.getTitle(),
                conversation.getStatus(),
                conversation.getCreatedAt(),
                conversation.getUpdatedAt(),
                messages,
                conversation.getConversationType() != null ? conversation.getConversationType() : TYPE_GENERAL,
                mentorResp
        );
    }

    private String buildMentorSystemInstruction(User user, Conversation conversation, String verifiedResourcesMd) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are SkillSync AI, a focused, empathetic Learning Mentor.\n");
        sb.append("Active Learning Context:\n");
        sb.append("- Skill: ").append(conversation.getMentorSkill()).append('\n');
        sb.append("- Target Role: ").append(conversation.getMentorTargetRole()).append('\n');
        sb.append("- Learner Proficiency (self-reported): ").append(conversation.getMentorProficiency()).append('\n');
        sb.append("- Preferred Language: ").append(conversation.getMentorLanguage()).append('\n');

        LearningMentorContextRequest stored = readContextJson(conversation.getMentorContextJson());
        if (stored != null) {
            if (stored.getTaskTitle() != null && !stored.getTaskTitle().isBlank()) {
                sb.append("- Roadmap Task: ").append(stored.getTaskTitle()).append('\n');
            }
            if (stored.getMilestoneLabel() != null && !stored.getMilestoneLabel().isBlank()) {
                sb.append("- Milestone: ").append(stored.getMilestoneLabel()).append('\n');
            }
            if (stored.getPracticalProjectOrExercise() != null && !stored.getPracticalProjectOrExercise().isBlank()) {
                sb.append("- Practical Exercise: ").append(stored.getPracticalProjectOrExercise()).append('\n');
            }
            if (stored.getWhyItMatters() != null && !stored.getWhyItMatters().isBlank()) {
                sb.append("- Why it matters: ").append(stored.getWhyItMatters()).append('\n');
            }
        }

        sb.append("\nSTRICT RULES:\n");
        sb.append("1. NEVER invent, guess, or fabricate YouTube channel names, video titles, playlists, or URLs.\n");
        sb.append("2. Do NOT repeatedly ask for proficiency level or preferred language since they are already known above.\n");
        sb.append("3. Do NOT claim that watching a video proves verified skill mastery or certification.\n");
        sb.append("4. Format cleanly with GitHub Markdown.\n");
        if (!verifiedResourcesMd.isEmpty()) {
            sb.append("\nVerified YouTube Channels you MAY recommend (use these exact URLs only):\n");
            sb.append(verifiedResourcesMd).append('\n');
        }
        return sb.toString();
    }

    private String detectProficiency(String text) {
        if (text == null) return null;
        String lower = text.trim().toLowerCase(Locale.ROOT);
        if (lower.equals("beginner") || lower.contains("completely new") || lower.startsWith("beginner")) {
            return "BEGINNER";
        }
        if (lower.equals("intermediate") || lower.contains("know the basics") || lower.startsWith("intermediate")) {
            return "INTERMEDIATE";
        }
        if (lower.equals("advanced") || lower.contains("understand the concepts") || lower.startsWith("advanced")) {
            return "ADVANCED";
        }
        return null;
    }

    private boolean isExplicitLevelChange(String text, String currentStage) {
        if (STAGE_ASK_PROFICIENCY.equals(currentStage)) return true;
        String lower = text.toLowerCase(Locale.ROOT);
        return lower.contains("switch to") || lower.contains("change level") || lower.contains("i am beginner")
                || lower.contains("i am intermediate") || lower.contains("i am advanced")
                || lower.equals("beginner") || lower.equals("intermediate") || lower.equals("advanced");
    }

    private String detectLanguage(String text) {
        if (text == null) return null;
        String lower = text.trim().toLowerCase(Locale.ROOT);
        if (lower.contains("english")) return "English";
        if (lower.contains("hindi")) return "Hindi";
        if (lower.contains("kannada")) return "Kannada";
        if (lower.contains("telugu")) return "Telugu";
        if (lower.contains("tamil")) return "Tamil";
        if (lower.contains("marathi")) return "Marathi";
        return null;
    }

    private String formatProficiency(String p) {
        if (p == null) return "Unknown";
        return p.substring(0, 1).toUpperCase(Locale.ROOT) + p.substring(1).toLowerCase(Locale.ROOT);
    }

    private String buildMentorTitle(LearningMentorContextRequest req) {
        if (req.getTaskTitle() != null && !req.getTaskTitle().isBlank()) {
            return truncate("Mentor: " + req.getTaskTitle().trim(), 60);
        }
        return truncate("Learn " + req.getSkillName().trim(), 60);
    }

    private String buildSystemInstruction(User user) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are SkillSync AI, an intelligent, empathetic, and knowledgeable Personal Career & Learning Assistant.\n");
        sb.append("Your capabilities include:\n");
        sb.append("- Answering general educational and programming concepts clearly with crisp explanations and code snippets when helpful.\n");
        sb.append("- Explaining Java, Spring Boot, DSA, full-stack, and software engineering principles in detail.\n");
        sb.append("- Assisting with career path planning, skill gap analysis, and tailored learning roadmaps.\n");
        sb.append("- Formulating interview preparation questions and evaluating candidate answers.\n");
        sb.append("- Giving constructive resume improvement and project ideas.\n\n");
        sb.append("You should answer all questions helpfully (general educational questions, coding questions, career questions, interview preparation, etc.). Format responses cleanly using GitHub Markdown (headings, bullet points, code blocks where appropriate).\n\n");

        if (user != null) {
            sb.append("--- Current Student / Candidate Profile ---\n");
            sb.append("Name: ").append(user.getName() != null ? user.getName() : "Candidate").append("\n");

            Optional<Candidate> candidateOpt = candidateRepository.findByUser(user);
            if (candidateOpt.isPresent()) {
                Candidate c = candidateOpt.get();
                if (c.getDegree() != null && !c.getDegree().isEmpty()) {
                    sb.append("Degree: ").append(c.getDegree());
                    if (c.getBranch() != null) sb.append(" (").append(c.getBranch()).append(")");
                    sb.append("\n");
                }
                if (c.getCollege() != null && !c.getCollege().isEmpty()) {
                    sb.append("College: ").append(c.getCollege()).append("\n");
                }
                if (c.getTargetDomain() != null && !c.getTargetDomain().isEmpty()) {
                    sb.append("Target Career Domain: ").append(c.getTargetDomain()).append("\n");
                }
                if (c.getCurrentDomain() != null && !c.getCurrentDomain().isEmpty()) {
                    sb.append("Current Focus Domain: ").append(c.getCurrentDomain()).append("\n");
                }
                if (c.getSkills() != null && !c.getSkills().isEmpty()) {
                    sb.append("Current Skills: ").append(c.getSkills()).append("\n");
                }
                if (c.getExperienceYears() != null && c.getExperienceYears() > 0) {
                    sb.append("Experience: ").append(c.getExperienceYears()).append(" years\n");
                }
            }
            sb.append("-------------------------------------------\n");
            sb.append("Personalize career guidance and learning suggestions using the candidate's profile whenever relevant, but answer general inquiries directly.\n");
        }

        return sb.toString();
    }

    public java.util.Map<String, Object> getProviderStatus() {
        return aiProviderRouter.getProviderStatus();
    }

    private String writeContextJson(LearningMentorContextRequest req) {
        try {
            return objectMapper.writeValueAsString(req);
        } catch (Exception e) {
            return null;
        }
    }

    private LearningMentorContextRequest readContextJson(String json) {
        if (json == null || json.isBlank()) return null;
        try {
            return objectMapper.readValue(json, LearningMentorContextRequest.class);
        } catch (Exception e) {
            return null;
        }
    }

    private String truncate(String value, int maxLen) {
        if (value == null) return "";
        return value.length() > maxLen ? value.substring(0, maxLen) : value;
    }

    private String generateTitleFromMessage(String message) {
        if (message == null || message.trim().isEmpty()) {
            return "New Career Chat";
        }
        String cleaned = message.trim().replaceAll("[\\r\\n]+", " ");
        if (cleaned.length() > 40) {
            cleaned = cleaned.substring(0, 37) + "...";
        }
        return cleaned;
    }
}
