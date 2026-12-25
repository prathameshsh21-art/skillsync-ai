package com.skillsync.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillsync.backend.DTO.RegisterRequest;
import com.skillsync.backend.DTO.interview.CreateInterviewRequest;
import com.skillsync.backend.DTO.interview.SubmitAnswerRequest;
import com.skillsync.backend.ai.AiErrorType;
import com.skillsync.backend.ai.AiProviderException;
import com.skillsync.backend.ai.AiProviderRouter;
import com.skillsync.backend.ai.AiRequest;
import com.skillsync.backend.ai.AiResult;
import com.skillsync.backend.entity.InterviewDifficulty;
import com.skillsync.backend.entity.InterviewMode;
import com.skillsync.backend.entity.InterviewType;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.ConversationRepository;
import com.skillsync.backend.repository.InterviewQuestionRepository;
import com.skillsync.backend.repository.InterviewSessionRepository;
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

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class InterviewIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private InterviewQuestionRepository questionRepository;

    @Autowired
    private InterviewSessionRepository sessionRepository;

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
        questionRepository.deleteAll();
        sessionRepository.deleteAll();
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
    @DisplayName("Valid lifecycle: create, persist answer on eval failure, retry without retyping, no duplicate AI call, reject skip/early complete, retry final report")
    public void fullInterviewLifecycleWithRetrySafety() throws Exception {
        // Unauthenticated requests return 401
        mockMvc.perform(get("/api/interviews")).andExpect(status().isUnauthorized());

        String token = registerAndToken("Riya Interview", "riya.e@skillsync.ai", "riyaPass123");

        // 1. Create interview (3 questions)
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validQuestionsJson3(), "groq", "llama-3.3-70b-versatile", false, 150L));

        CreateInterviewRequest createReq = new CreateInterviewRequest();
        createReq.setTargetRole("Java Backend Developer");
        createReq.setInterviewType(InterviewType.TECHNICAL);
        createReq.setDifficulty(InterviewDifficulty.INTERMEDIATE);
        createReq.setQuestionCount(3);

        MvcResult created = mockMvc.perform(post("/api/interviews")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status", is("IN_PROGRESS")))
                .andExpect(jsonPath("$.questions", hasSize(3)))
                .andReturn();

        JsonNode sessionNode = objectMapper.readTree(created.getResponse().getContentAsString());
        long sessionId = sessionNode.get("id").asLong();
        long q1Id = sessionNode.get("questions").get(0).get("id").asLong();
        long q2Id = sessionNode.get("questions").get(1).get("id").asLong();
        long q3Id = sessionNode.get("questions").get(2).get("id").asLong();

        // 2. Question skipping is rejected (409)
        mockMvc.perform(post("/api/interviews/" + sessionId + "/questions/" + q2Id + "/answer")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SubmitAnswerRequest("Skipping ahead"))))
                .andExpect(status().isConflict());

        // 3. Completing before all evaluated is rejected (409)
        mockMvc.perform(post("/api/interviews/" + sessionId + "/complete")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isConflict());

        // 4. AI evaluation TIMEOUT retains saved answer with evaluated=false
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenThrow(new AiProviderException("groq", AiErrorType.TIMEOUT, 504, "Timed out"));

        mockMvc.perform(post("/api/interviews/" + sessionId + "/questions/" + q1Id + "/answer")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SubmitAnswerRequest("HashMap uses buckets and hashCode/equals."))))
                .andExpect(status().isGatewayTimeout());

        mockMvc.perform(get("/api/interviews/" + sessionId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.questions[0].candidateAnswer", is("HashMap uses buckets and hashCode/equals.")))
                .andExpect(jsonPath("$.questions[0].evaluated", is(false)));

        // 5. Retry evaluation WITHOUT retyping answer body succeeds
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validEvalJson(8), "groq", "llama-3.3-70b-versatile", false, 120L));

        mockMvc.perform(post("/api/interviews/" + sessionId + "/questions/" + q1Id + "/answer")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.evaluated", is(true)))
                .andExpect(jsonPath("$.score", is(8)));

        // 6. Duplicate evaluation on already evaluated Q1 returns cached result WITHOUT calling AI again
        reset(aiProviderRouter);
        mockMvc.perform(post("/api/interviews/" + sessionId + "/questions/" + q1Id + "/answer")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SubmitAnswerRequest("Different text"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score", is(8)));
        verify(aiProviderRouter, times(0)).generate(any(AiRequest.class));

        // 7. Answer Q2 (score 6) and Q3 (score 10) -> avg 8.0 * 10 = 80/100
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validEvalJson(6), "groq", "llama-3.3-70b-versatile", false, 100L));
        mockMvc.perform(post("/api/interviews/" + sessionId + "/questions/" + q2Id + "/answer")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SubmitAnswerRequest("Spring Security uses filter chains."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score", is(6)));

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validEvalJson(10), "groq", "llama-3.3-70b-versatile", false, 100L));
        mockMvc.perform(post("/api/interviews/" + sessionId + "/questions/" + q3Id + "/answer")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SubmitAnswerRequest("Use indexes and EXPLAIN plans."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score", is(10)));

        // 8. Final report QUOTA_EXHAUSTED keeps session IN_PROGRESS and preserves evaluations
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenThrow(new AiProviderException("groq", AiErrorType.QUOTA_EXHAUSTED, 429, "Quota exhausted"));

        mockMvc.perform(post("/api/interviews/" + sessionId + "/complete")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isTooManyRequests());

        mockMvc.perform(get("/api/interviews/" + sessionId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("IN_PROGRESS")))
                .andExpect(jsonPath("$.questions[2].evaluated", is(true)));

        // 9. Retry complete succeeds with computed score 80/100 and final report
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validFinalReportJson(), "groq", "llama-3.3-70b-versatile", false, 110L));

        mockMvc.perform(post("/api/interviews/" + sessionId + "/complete")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("COMPLETED")))
                .andExpect(jsonPath("$.overallScore", is(80)))
                .andExpect(jsonPath("$.finalReport.strongestAreas", hasSize(2)));

        // 10. History persistence check
        mockMvc.perform(get("/api/interviews")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].overallScore", is(80)));
    }

    @Test
    @DisplayName("Rejects malformed question JSON, wrong question count, and cross-user access; supports abandon")
    public void validationOwnershipAndAbandon() throws Exception {
        String ownerToken = registerAndToken("Owner E", "owner.e@skillsync.ai", "ownerPass123");
        String otherToken = registerAndToken("Other E", "other.e@skillsync.ai", "otherPass123");

        CreateInterviewRequest createReq = new CreateInterviewRequest();
        createReq.setTargetRole("Backend Engineer");
        createReq.setInterviewType(InterviewType.MIXED);
        createReq.setDifficulty(InterviewDifficulty.BEGINNER);
        createReq.setQuestionCount(3);

        // Malformed JSON -> 502, nothing saved
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult("not-json", "groq", "llama-3.3-70b-versatile", false, 50L));
        mockMvc.perform(post("/api/interviews")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isBadGateway());
        assertEquals(0, sessionRepository.count());

        // Wrong question count (2 instead of 3) -> 502, nothing saved
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult("{\"questions\":[{\"questionOrder\":1,\"topic\":\"Java\",\"questionText\":\"Q1?\"},{\"questionOrder\":2,\"topic\":\"SQL\",\"questionText\":\"Q2?\"}]}", "groq", "llama-3.3-70b-versatile", false, 50L));
        mockMvc.perform(post("/api/interviews")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isBadGateway());
        assertEquals(0, sessionRepository.count());

        // Valid creation
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validQuestionsJson3(), "groq", "llama-3.3-70b-versatile", false, 100L));
        MvcResult created = mockMvc.perform(post("/api/interviews")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode node = objectMapper.readTree(created.getResponse().getContentAsString());
        long sessionId = node.get("id").asLong();
        long q1Id = node.get("questions").get(0).get("id").asLong();

        // Cross-user access denied with 404
        mockMvc.perform(get("/api/interviews/" + sessionId).header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(post("/api/interviews/" + sessionId + "/questions/" + q1Id + "/answer")
                        .header("Authorization", "Bearer " + otherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SubmitAnswerRequest("Hijack"))))
                .andExpect(status().isNotFound());
        mockMvc.perform(post("/api/interviews/" + sessionId + "/complete").header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(post("/api/interviews/" + sessionId + "/abandon").header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/interviews/" + sessionId).header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        // Owner abandons session
        mockMvc.perform(post("/api/interviews/" + sessionId + "/abandon").header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("ABANDONED")));

        // Verify FULL_VOICE and CAMERA_VOICE interaction mode persistence
        createReq.setInteractionMode(InterviewMode.FULL_VOICE);
        mockMvc.perform(post("/api/interviews")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.interactionMode", is("FULL_VOICE")));

        createReq.setInteractionMode(InterviewMode.CAMERA_VOICE);
        mockMvc.perform(post("/api/interviews")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.interactionMode", is("CAMERA_VOICE")));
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

    private String validQuestionsJson3() {
        return """
                {
                  "questions": [
                    {
                      "questionOrder": 1,
                      "topic": "Java Collections",
                      "questionText": "How does HashMap handle hash collisions in Java?",
                      "evaluationFocus": "Buckets, linked lists, treeification"
                    },
                    {
                      "questionOrder": 2,
                      "topic": "Spring Security",
                      "questionText": "How does stateless JWT authentication work in Spring Security?",
                      "evaluationFocus": "OncePerRequestFilter and SecurityContext"
                    },
                    {
                      "questionOrder": 3,
                      "topic": "SQL Performance",
                      "questionText": "How would you optimize a slow SQL JOIN query in MySQL?",
                      "evaluationFocus": "Indexes and EXPLAIN plan"
                    }
                  ]
                }
                """;
    }

    private String validEvalJson(int score) {
        return """
                {
                  "score": %d,
                  "criteriaScores": {
                    "technicalCorrectness": %d,
                    "relevance": %d,
                    "clarityStructure": %d,
                    "problemSolving": %d,
                    "communication": %d
                  },
                  "strengths": ["Clear core explanation"],
                  "weaknesses": ["Could include a concrete code example"],
                  "missingConcepts": ["Edge-case handling"],
                  "suggestions": ["Walk through time complexity briefly"],
                  "suggestedAnswer": "A strong answer explains the mechanism, trade-offs, and practical usage clearly."
                }
                """.formatted(score, score, score, score, score, score);
    }

    private String validFinalReportJson() {
        return """
                {
                  "strongestAreas": ["SQL indexing fundamentals", "Java core concepts"],
                  "areasToImprove": ["Spring Security filter order"],
                  "recommendedNextSteps": ["Practice explaining JWT validation flow aloud"]
                }
                """;
    }
}
