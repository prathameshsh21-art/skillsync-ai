package com.skillsync.backend;

import com.skillsync.backend.DTO.chat.ConversationDetailResponse;
import com.skillsync.backend.DTO.chat.ConversationResponse;
import com.skillsync.backend.DTO.chat.CreateConversationRequest;
import com.skillsync.backend.DTO.chat.SendMessageRequest;
import com.skillsync.backend.ai.AiErrorType;
import com.skillsync.backend.ai.AiProviderException;
import com.skillsync.backend.ai.AiProviderRouter;
import com.skillsync.backend.ai.AiRequest;
import com.skillsync.backend.ai.AiResult;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.ConversationRepository;
import com.skillsync.backend.repository.UserRepository;
import com.skillsync.backend.service.ChatService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@SpringBootTest
@Transactional
public class ChatServiceTest {

    @Autowired
    private ChatService chatService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @MockitoBean
    private AiProviderRouter aiProviderRouter;

    private User user1;
    private User user2;

    @BeforeEach
    public void setup() {
        conversationRepository.deleteAll();
        candidateRepository.deleteAll();
        userRepository.deleteAll();

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult("Mocked AI response for unit test.", "groq", "llama-3.3-70b-versatile", false, 3L));

        user1 = new User();
        user1.setName("Alice Dev");
        user1.setEmail("alice@skillsync.ai");
        user1.setPassword("hashedpassword123");
        user1 = userRepository.save(user1);

        user2 = new User();
        user2.setName("Bob Candidate");
        user2.setEmail("bob@skillsync.ai");
        user2.setPassword("hashedpassword456");
        user2 = userRepository.save(user2);
    }

    @Test
    public void testCreateAndListConversations() {
        CreateConversationRequest req = new CreateConversationRequest("Java Preparation", null);
        ConversationDetailResponse detail = chatService.createConversation(user1, req);

        assertNotNull(detail.getId());
        assertEquals("Java Preparation", detail.getTitle());
        assertEquals("ACTIVE", detail.getStatus());

        List<ConversationResponse> user1List = chatService.getUserConversations(user1);
        assertEquals(1, user1List.size());
        assertEquals("Java Preparation", user1List.get(0).getTitle());

        // User 2 should have 0 conversations
        List<ConversationResponse> user2List = chatService.getUserConversations(user2);
        assertEquals(0, user2List.size());
    }

    @Test
    public void testUserCannotAccessOthersConversation() {
        CreateConversationRequest req = new CreateConversationRequest("Alice Secret Chat", null);
        ConversationDetailResponse detail = chatService.createConversation(user1, req);

        // User 2 tries to get Alice's conversation
        assertThrows(ResponseStatusException.class, () -> {
            chatService.getConversation(user2, detail.getId());
        });

        // User 2 tries to send message to Alice's conversation
        assertThrows(ResponseStatusException.class, () -> {
            chatService.sendMessage(user2, detail.getId(), new SendMessageRequest("Hello Alice?"));
        });

        // User 2 tries to delete Alice's conversation
        assertThrows(ResponseStatusException.class, () -> {
            chatService.deleteConversation(user2, detail.getId());
        });
    }

    @Test
    public void testSendMessageAndContextRetention() {
        CreateConversationRequest req = new CreateConversationRequest("Spring Learning", null);
        ConversationDetailResponse detail = chatService.createConversation(user1, req);

        // Send first message
        chatService.sendMessage(user1, detail.getId(), new SendMessageRequest("What is Spring Boot?"));

        // Retrieve conversation detail
        ConversationDetailResponse updated = chatService.getConversation(user1, detail.getId());
        assertEquals(2, updated.getMessages().size()); // 1 User message + 1 AI response
        assertEquals("USER", updated.getMessages().get(0).getSender());
        assertEquals("What is Spring Boot?", updated.getMessages().get(0).getContent());
        assertEquals("AI", updated.getMessages().get(1).getSender());
        assertEquals("Mocked AI response for unit test.", updated.getMessages().get(1).getContent());
        verify(aiProviderRouter).generate(any(AiRequest.class));
    }

    @Test
    public void testAiFailureIsNotPersistedAsAiMessage() {
        CreateConversationRequest req = new CreateConversationRequest("Failure Check", null);
        ConversationDetailResponse detail = chatService.createConversation(user1, req);

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenThrow(new AiProviderException("groq", AiErrorType.RATE_LIMITED, 429, "Rate limit exceeded"));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                chatService.sendMessage(user1, detail.getId(), new SendMessageRequest("Explain JWT"))
        );
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getStatusCode());

        ConversationDetailResponse afterFailure = chatService.getConversation(user1, detail.getId());
        assertTrue(afterFailure.getMessages().stream().noneMatch(m -> "AI".equals(m.getSender())));
    }
}
