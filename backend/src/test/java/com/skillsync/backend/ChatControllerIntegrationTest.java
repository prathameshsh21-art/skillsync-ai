package com.skillsync.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillsync.backend.DTO.LoginRequest;
import com.skillsync.backend.DTO.RegisterRequest;
import com.skillsync.backend.DTO.chat.CreateConversationRequest;
import com.skillsync.backend.DTO.chat.SendMessageRequest;
import com.skillsync.backend.ai.AiErrorType;
import com.skillsync.backend.ai.AiProviderException;
import com.skillsync.backend.ai.AiProviderRouter;
import com.skillsync.backend.ai.AiRequest;
import com.skillsync.backend.ai.AiResult;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.ConversationRepository;
import com.skillsync.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class ChatControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @MockitoBean
    private AiProviderRouter aiProviderRouter;

    @BeforeEach
    public void setup() {
        conversationRepository.deleteAll();
        candidateRepository.deleteAll();
        userRepository.deleteAll();

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult("Mocked AI response for integration test.", "groq", "llama-3.3-70b-versatile", false, 5L));
        when(aiProviderRouter.getProviderStatus())
                .thenReturn(Map.of(
                        "provider", "groq",
                        "configured", false,
                        "fallbackEnabled", false,
                        "fallbackProvider", "",
                        "fallbackConfigured", false
                ));
    }

    private String getJwtToken(String name, String email, String password) throws Exception {
        // Register
        RegisterRequest registerRequest = new RegisterRequest();
        registerRequest.setName(name);
        registerRequest.setEmail(email);
        registerRequest.setPassword(password);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isOk());

        // Login
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setEmail(email);
        loginRequest.setPassword(password);

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        String responseBody = loginResult.getResponse().getContentAsString();
        return objectMapper.readTree(responseBody).path("token").asText();
    }

    @Test
    public void testFullChatLifecycleAndUserIsolation() throws Exception {
        // 1. User A logs in
        String tokenA = getJwtToken("User A", "userA@skillsync.ai", "pass12345");
        // 2. User B logs in
        String tokenB = getJwtToken("User B", "userB@skillsync.ai", "pass67890");

        // 3. User A creates a conversation
        CreateConversationRequest createReq = new CreateConversationRequest("Java Spring Prep", null);
        MvcResult createResult = mockMvc.perform(post("/api/conversations")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title", is("Java Spring Prep")))
                .andReturn();

        long conversationIdA = objectMapper.readTree(createResult.getResponse().getContentAsString()).path("id").asLong();

        // 4. User A sends a message in the conversation
        SendMessageRequest msgReq = new SendMessageRequest("What is Spring Boot Auto-Configuration?");
        mockMvc.perform(post("/api/conversations/" + conversationIdA + "/messages")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(msgReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sender", is("AI")))
                .andExpect(jsonPath("$.content", is("Mocked AI response for integration test.")))
                .andExpect(jsonPath("$.provider", is("groq")))
                .andExpect(jsonPath("$.fallbackUsed", is(false)));
        verify(aiProviderRouter).generate(any(AiRequest.class));

        // 5. User A fetches their conversation list
        mockMvc.perform(get("/api/conversations")
                .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id", is((int) conversationIdA)))
                .andExpect(jsonPath("$[0].title", is("Java Spring Prep")));

        // 6. User A fetches the conversation detail (should contain 2 messages: USER + AI)
        mockMvc.perform(get("/api/conversations/" + conversationIdA)
                .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.messages", hasSize(2)))
                .andExpect(jsonPath("$.messages[0].sender", is("USER")))
                .andExpect(jsonPath("$.messages[0].content", is("What is Spring Boot Auto-Configuration?")))
                .andExpect(jsonPath("$.messages[1].sender", is("AI")));

        // 7. SECURITY: User B attempts to access User A's conversation -> MUST FAIL (404/Not Found)
        mockMvc.perform(get("/api/conversations/" + conversationIdA)
                .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        // 8. SECURITY: User B attempts to send message to User A's conversation -> MUST FAIL (404/Not Found)
        mockMvc.perform(post("/api/conversations/" + conversationIdA + "/messages")
                .header("Authorization", "Bearer " + tokenB)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new SendMessageRequest("Hacking attempt"))))
                .andExpect(status().isNotFound());

        // 9. SECURITY: User B's conversation list is empty
        mockMvc.perform(get("/api/conversations")
                .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        // 10. SECURITY: Unauthenticated request to /api/conversations -> MUST FAIL (401 Unauthorized)
        mockMvc.perform(get("/api/conversations"))
                .andExpect(status().isUnauthorized());

        // 11. User A deletes the conversation
        mockMvc.perform(delete("/api/conversations/" + conversationIdA)
                .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk());

        // 12. Verification: User A's list is now empty
        mockMvc.perform(get("/api/conversations")
                .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    public void testAiFailureReturnsErrorAndDoesNotPersistAiErrorMessage() throws Exception {
        String token = getJwtToken("User C", "userC@skillsync.ai", "pass12345");

        CreateConversationRequest createReq = new CreateConversationRequest("Error Handling Chat", null);
        MvcResult createResult = mockMvc.perform(post("/api/conversations")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andReturn();

        long conversationId = objectMapper.readTree(createResult.getResponse().getContentAsString()).path("id").asLong();

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenThrow(new AiProviderException("groq", AiErrorType.PROVIDER_UNAVAILABLE, 503, "AI service temporarily unavailable"));

        mockMvc.perform(post("/api/conversations/" + conversationId + "/messages")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SendMessageRequest("Hello AI"))))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message", is("AI service temporarily unavailable")));

        mockMvc.perform(get("/api/conversations/" + conversationId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.messages", hasSize(0)));
    }

    @Test
    public void testProviderStatusRequiresAuthAndReturnsSafeMetadata() throws Exception {
        mockMvc.perform(get("/api/conversations/provider-status"))
                .andExpect(status().isUnauthorized());

        String token = getJwtToken("User D", "userD@skillsync.ai", "pass12345");
        mockMvc.perform(get("/api/conversations/provider-status")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.provider", is("groq")))
                .andExpect(jsonPath("$.apiKey").doesNotExist());
    }
}
