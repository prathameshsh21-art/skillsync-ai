package com.skillsync.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillsync.backend.DTO.RegisterRequest;
import com.skillsync.backend.DTO.chat.CreateConversationRequest;
import com.skillsync.backend.DTO.chat.LearningMentorContextRequest;
import com.skillsync.backend.DTO.chat.SendMessageRequest;
import com.skillsync.backend.ai.AiProviderRouter;
import com.skillsync.backend.ai.AiRequest;
import com.skillsync.backend.ai.AiResult;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.ConversationRepository;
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

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class LearningMentorIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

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
        conversationRepository.deleteAll();
        candidateRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("Guided mentor flow: separate conversations, no auto-send, proficiency -> language -> Kannada fallback -> English verified resources")
    public void guidedMentorFlowAndLanguageFallback() throws Exception {
        String token = registerAndToken("Meera Mentor", "meera.mentor@skillsync.ai", "meeraPass123");

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(
                        "Here is a personalized Java learning plan suited for your level.",
                        "groq",
                        "llama-3.3-70b-versatile",
                        false,
                        120L
                ));

        // 1. Create contextual conversation from missing Java skill (NO initialMessage => no auto-send)
        LearningMentorContextRequest javaCtx = new LearningMentorContextRequest();
        javaCtx.setSourceType("MISSING_SKILL");
        javaCtx.setSkillName("Java");
        javaCtx.setTargetRole("Backend Developer");
        javaCtx.setPriority("HIGH");
        javaCtx.setWhyItMatters("Core language for Spring Boot backend roles.");

        CreateConversationRequest javaReq = new CreateConversationRequest();
        javaReq.setMentorContext(javaCtx);

        MvcResult javaCreated = mockMvc.perform(post("/api/conversations")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(javaReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.conversationType", is("LEARNING_MENTOR")))
                .andExpect(jsonPath("$.messages", hasSize(0)))
                .andExpect(jsonPath("$.mentorContext.skillName", is("Java")))
                .andExpect(jsonPath("$.mentorContext.mentorStage", is("ASK_PROFICIENCY")))
                .andReturn();

        long javaConvId = objectMapper.readTree(javaCreated.getResponse().getContentAsString()).get("id").asLong();

        // 2. Create separate contextual conversation from Docker roadmap task
        LearningMentorContextRequest dockerCtx = new LearningMentorContextRequest();
        dockerCtx.setSourceType("ROADMAP_TASK");
        dockerCtx.setSkillName("Docker");
        dockerCtx.setTargetRole("Backend Developer");
        dockerCtx.setTaskTitle("Docker Fundamentals for Java Applications");
        dockerCtx.setDifficultyLevel("BEGINNER");
        dockerCtx.setMilestoneLabel("Week 1 Milestone");
        dockerCtx.setGapAddressed("Docker");

        CreateConversationRequest dockerReq = new CreateConversationRequest();
        dockerReq.setMentorContext(dockerCtx);

        MvcResult dockerCreated = mockMvc.perform(post("/api/conversations")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dockerReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.conversationType", is("LEARNING_MENTOR")))
                .andExpect(jsonPath("$.messages", hasSize(0)))
                .andReturn();

        long dockerConvId = objectMapper.readTree(dockerCreated.getResponse().getContentAsString()).get("id").asLong();
        assertNotEquals(javaConvId, dockerConvId);
        assertEquals(2, conversationRepository.count());

        // 3. Send introductory message -> AI MUST ask proficiency level before language
        mockMvc.perform(post("/api/conversations/" + javaConvId + "/messages")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SendMessageRequest(
                                "I noticed that Java is one of my missing skills for Backend Developer."
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", containsString("how would you describe your current knowledge")))
                .andExpect(jsonPath("$.content", containsString("Beginner")))
                .andExpect(jsonPath("$.content", containsString("Intermediate")))
                .andExpect(jsonPath("$.content", containsString("Advanced")));

        // 4. Reply Beginner -> AI asks preferred learning language (English / Hindi / Kannada)
        mockMvc.perform(post("/api/conversations/" + javaConvId + "/messages")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SendMessageRequest("Beginner — I am completely new to this."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", containsString("Which language would you prefer")))
                .andExpect(jsonPath("$.content", containsString("English")))
                .andExpect(jsonPath("$.content", containsString("Hindi")))
                .andExpect(jsonPath("$.content", containsString("Kannada")));

        // 5. Select Kannada (unverified in catalogue) -> honest fallback, does NOT silently switch
        mockMvc.perform(post("/api/conversations/" + javaConvId + "/messages")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SendMessageRequest("Kannada"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", containsString("do not currently have a verified")))
                .andExpect(jsonPath("$.content", containsString("English")));

        // 6. Select Hindi -> returns verified Hindi YouTube channel URLs
        MvcResult hindiRes = mockMvc.perform(post("/api/conversations/" + javaConvId + "/messages")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SendMessageRequest("Hindi"))))
                .andExpect(status().isOk())
                .andReturn();
        String hindiBody = objectMapper.readTree(hindiRes.getResponse().getContentAsString()).get("content").asText();
        assertTrue(hindiBody.contains("https://www.youtube.com/"));
        assertTrue(hindiBody.contains("CodeWithHarry") || hindiBody.contains("Apna College"));

        // 7. Confirm persisted state remembers proficiency and language
        mockMvc.perform(get("/api/conversations/" + javaConvId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mentorContext.selectedProficiency", is("BEGINNER")))
                .andExpect(jsonPath("$.mentorContext.preferredLanguage", is("Hindi")));

        // 8. Switch to English -> verified English YouTube channels
        MvcResult englishRes = mockMvc.perform(post("/api/conversations/" + javaConvId + "/messages")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SendMessageRequest("English"))))
                .andExpect(status().isOk())
                .andReturn();
        String englishBody = objectMapper.readTree(englishRes.getResponse().getContentAsString()).get("content").asText();
        assertTrue(englishBody.contains("https://www.youtube.com/"));
        assertTrue(englishBody.contains("Telusko") || englishBody.contains("freeCodeCamp"));

        // 9. Normal GENERAL chat continues to work unchanged
        mockMvc.perform(post("/api/conversations")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateConversationRequest("General Q", null))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.conversationType", is("GENERAL")));
    }

    @Test
    @DisplayName("Cross-user access to a contextual mentor conversation is denied with 404")
    public void crossUserMentorAccessDenied() throws Exception {
        String ownerToken = registerAndToken("Owner Mentor", "owner.mentor@skillsync.ai", "ownerPass123");
        String otherToken = registerAndToken("Other Mentor", "other.mentor@skillsync.ai", "otherPass123");

        LearningMentorContextRequest ctx = new LearningMentorContextRequest();
        ctx.setSourceType("UNDERDEVELOPED_SKILL");
        ctx.setSkillName("SQL");
        ctx.setTargetRole("Backend Developer");

        CreateConversationRequest req = new CreateConversationRequest();
        req.setMentorContext(ctx);

        MvcResult created = mockMvc.perform(post("/api/conversations")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode node = objectMapper.readTree(created.getResponse().getContentAsString());
        long convId = node.get("id").asLong();

        mockMvc.perform(get("/api/conversations/" + convId)
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + otherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SendMessageRequest("Beginner"))))
                .andExpect(status().isNotFound());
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
}
