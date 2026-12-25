package com.skillsync.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillsync.backend.DTO.RegisterRequest;
import com.skillsync.backend.ai.AiErrorType;
import com.skillsync.backend.ai.AiProviderException;
import com.skillsync.backend.ai.AiProviderRouter;
import com.skillsync.backend.ai.AiRequest;
import com.skillsync.backend.ai.AiResult;
import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.ConversationRepository;
import com.skillsync.backend.repository.LearningPlanRepository;
import com.skillsync.backend.repository.LearningTaskRepository;
import com.skillsync.backend.repository.ResumeAnalysisRepository;
import com.skillsync.backend.repository.ResumeRepository;
import com.skillsync.backend.repository.SkillGapAnalysisRepository;
import com.skillsync.backend.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class SkillGapAndLearningPlanIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private LearningTaskRepository learningTaskRepository;

    @Autowired
    private LearningPlanRepository learningPlanRepository;

    @Autowired
    private SkillGapAnalysisRepository skillGapAnalysisRepository;

    @Autowired
    private ResumeAnalysisRepository resumeAnalysisRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private UserRepository userRepository;

    @MockitoBean
    private AiProviderRouter aiProviderRouter;

    @BeforeEach
    public void cleanBefore() {
        cleanAll();
    }

    @AfterEach
    public void cleanAfter() {
        cleanAll();
    }

    private void cleanAll() {
        learningTaskRepository.deleteAll();
        learningPlanRepository.deleteAll();
        skillGapAnalysisRepository.deleteAll();
        resumeAnalysisRepository.deleteAll();
        resumeRepository.deleteAll();
        conversationRepository.deleteAll();
        candidateRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("Full skill gap + learning roadmap + progress persistence + deletion preserves learning plan")
    public void endToEndSkillGapAndLearningProgress() throws Exception {
        // Unauthenticated requests are rejected with 401
        mockMvc.perform(get("/api/skill-gaps")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/learning-plans")).andExpect(status().isUnauthorized());

        String ownerToken = registerAndToken("Kavya Iyer", "kavya.d@skillsync.ai", "kavyaPass123");
        saveCandidateProfile(ownerToken, "Kavya Iyer", "Java Backend Developer", "Java 17, Spring Boot, MySQL");

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validSkillGapJson(), "groq", "llama-3.3-70b-versatile", false, 140L));

        // 1. Analyze without JD (role-based)
        MvcResult gapResult = mockMvc.perform(post("/api/skill-gaps/analyze")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.targetRole", is("Java Backend Developer")))
                .andExpect(jsonPath("$.jobDescriptionProvided", is(false)))
                .andExpect(jsonPath("$.matchedSkills", hasSize(1)))
                .andExpect(jsonPath("$.missingSkills", hasSize(1)))
                .andReturn();

        long gapId = objectMapper.readTree(gapResult.getResponse().getContentAsString()).get("id").asLong();

        // 2. Generate learning roadmap from skill gap analysis
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validLearningPlanJson(), "groq", "llama-3.3-70b-versatile", false, 190L));

        MvcResult planResult = mockMvc.perform(post("/api/learning-plans/generate")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "skillGapAnalysisId", gapId,
                                "focusMode", "ALL"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalTasks", is(2)))
                .andExpect(jsonPath("$.completedTasks", is(0)))
                .andExpect(jsonPath("$.completionPercent", is(0)))
                .andReturn();

        JsonNode planNode = objectMapper.readTree(planResult.getResponse().getContentAsString());
        long planId = planNode.get("id").asLong();
        long task1Id = planNode.get("tasks").get(0).get("id").asLong();

        // 3. Update task status to COMPLETED and verify persisted progress
        mockMvc.perform(patch("/api/learning-plans/tasks/" + task1Id + "/status")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "COMPLETED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completedTasks", is(1)))
                .andExpect(jsonPath("$.completionPercent", is(50)))
                .andExpect(jsonPath("$.tasks[0].status", is("COMPLETED")));

        // 4. Delete the SkillGapAnalysis and confirm LearningPlan & progress remain preserved
        mockMvc.perform(delete("/api/skill-gaps/" + gapId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk());

        assertEquals(0, skillGapAnalysisRepository.count());
        assertEquals(1, learningPlanRepository.count());

        mockMvc.perform(get("/api/learning-plans/" + planId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.skillGapAnalysisId", nullValue()))
                .andExpect(jsonPath("$.completedTasks", is(1)))
                .andExpect(jsonPath("$.completionPercent", is(50)));
    }

    @Test
    @DisplayName("Enforces strict candidate ownership across skill gaps, learning plans, and task updates")
    public void enforcesStrictOwnership() throws Exception {
        String ownerToken = registerAndToken("Owner D", "owner.d@skillsync.ai", "ownerPass123");
        String otherToken = registerAndToken("Other D", "other.d@skillsync.ai", "otherPass123");

        saveCandidateProfile(ownerToken, "Owner D", "Backend Engineer", "Java, SQL");

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validSkillGapJson(), "groq", "llama-3.3-70b-versatile", false, 100L));
        MvcResult gapResult = mockMvc.perform(post("/api/skill-gaps/analyze")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isCreated())
                .andReturn();
        long gapId = objectMapper.readTree(gapResult.getResponse().getContentAsString()).get("id").asLong();

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validLearningPlanJson(), "groq", "llama-3.3-70b-versatile", false, 100L));
        MvcResult planResult = mockMvc.perform(post("/api/learning-plans/generate")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("skillGapAnalysisId", gapId))))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode planNode = objectMapper.readTree(planResult.getResponse().getContentAsString());
        long planId = planNode.get("id").asLong();
        long taskId = planNode.get("tasks").get(0).get("id").asLong();

        // Other user cannot read, generate from, update, or delete owner's records
        mockMvc.perform(get("/api/skill-gaps/" + gapId).header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/skill-gaps/" + gapId).header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(post("/api/learning-plans/generate")
                        .header("Authorization", "Bearer " + otherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("skillGapAnalysisId", gapId))))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/learning-plans/" + planId).header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(patch("/api/learning-plans/tasks/" + taskId + "/status")
                        .header("Authorization", "Bearer " + otherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "COMPLETED"))))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/learning-plans/" + planId).header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("AI provider timeout, quota exhaustion, and malformed output never persist records")
    public void aiFailuresNeverPersist() throws Exception {
        String token = registerAndToken("Dev Error", "dev.err@skillsync.ai", "devPass123");
        saveCandidateProfile(token, "Dev Error", "Backend Engineer", "Java");

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenThrow(new AiProviderException("groq", AiErrorType.TIMEOUT, 504, "Timed out"));
        mockMvc.perform(post("/api/skill-gaps/analyze")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isGatewayTimeout());

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenThrow(new AiProviderException("groq", AiErrorType.QUOTA_EXHAUSTED, 429, "Quota exhausted"));
        mockMvc.perform(post("/api/skill-gaps/analyze")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isTooManyRequests());

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult("{malformed", "groq", "llama-3.3-70b-versatile", false, 50L));
        mockMvc.perform(post("/api/skill-gaps/analyze")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadGateway());

        assertEquals(0, skillGapAnalysisRepository.count());
        assertEquals(0, learningPlanRepository.count());
    }

    private void saveCandidateProfile(String token, String fullName, String targetDomain, String skills) throws Exception {
        Candidate c = new Candidate();
        c.setFullName(fullName);
        c.setPhone("9876543210");
        c.setCollege("VIT");
        c.setDegree("B.Tech");
        c.setBranch("CSE");
        c.setTargetDomain(targetDomain);
        c.setSkills(skills);

        mockMvc.perform(post("/api/candidate")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(c)))
                .andExpect(status().isOk());
    }

    private String registerAndToken(String name, String email, String password) throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setName(name);
        req.setEmail(email);
        req.setPassword(password);

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    private String validSkillGapJson() {
        return """
                {
                  "summary": "Core Java is evidenced; Docker is missing for target backend roles.",
                  "matchedSkills": [
                    { "skill": "Java 17", "evidenceSource": "Candidate profile", "currentLevel": "UNKNOWN" }
                  ],
                  "underdevelopedSkills": [
                    { "skill": "MySQL", "priority": "MEDIUM", "currentLevel": "UNKNOWN", "targetLevel": "INTERMEDIATE", "reason": "No indexing or optimization details." }
                  ],
                  "missingSkills": [
                    { "skill": "Docker", "priority": "HIGH", "category": "DevOps", "whyItMatters": "Needed for consistent local and cloud backend deployment." }
                  ]
                }
                """;
    }

    private String validLearningPlanJson() {
        return """
                {
                  "title": "Java Backend Study Roadmap",
                  "overview": "Build containerization and database skills step by step.",
                  "tasks": [
                    {
                      "stepOrder": 1,
                      "title": "Containerize a Spring Boot Service",
                      "skillGapAddressed": "Docker",
                      "gapConnectionReason": "Directly addresses missing Docker experience.",
                      "difficultyLevel": "BEGINNER",
                      "milestoneLabel": "Week 1 Milestone",
                      "practicalProjectOrExercise": "Create a Dockerfile for SkillSync backend."
                    },
                    {
                      "stepOrder": 2,
                      "title": "Optimize MySQL Queries & Indexes",
                      "skillGapAddressed": "MySQL",
                      "gapConnectionReason": "Strengthens underdeveloped SQL performance skills.",
                      "difficultyLevel": "INTERMEDIATE",
                      "milestoneLabel": "Week 2 Milestone",
                      "practicalProjectOrExercise": "Analyze EXPLAIN plans on join queries."
                    }
                  ]
                }
                """;
    }
}
