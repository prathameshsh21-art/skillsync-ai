package com.skillsync.backend.service;

import com.skillsync.backend.ai.AiProviderException;
import com.skillsync.backend.ai.AiRequest;
import com.skillsync.backend.ai.AiResult;
import com.skillsync.backend.ai.GeminiProvider;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Backwards-compatible facade delegating to {@link GeminiProvider} in the shared AI architecture.
 */
@Service
public class GeminiService {

    private final GeminiProvider geminiProvider;

    public GeminiService(GeminiProvider geminiProvider) {
        this.geminiProvider = geminiProvider;
    }

    public static class ChatTurn {
        private final String role; // "user" or "model"
        private final String content;

        public ChatTurn(String role, String content) {
            this.role = role;
            this.content = content;
        }

        public String getRole() {
            return role;
        }

        public String getContent() {
            return content;
        }
    }

    public String generateChatResponse(String systemInstruction, List<ChatTurn> conversationHistory, String latestUserMessage) {
        List<AiRequest.ChatTurn> turns = conversationHistory == null
                ? Collections.emptyList()
                : conversationHistory.stream()
                .map(t -> new AiRequest.ChatTurn(t.getRole(), t.getContent()))
                .collect(Collectors.toList());

        AiRequest request = new AiRequest(systemInstruction, turns, latestUserMessage);
        try {
            AiResult result = geminiProvider.generate(request);
            return result.getContent();
        } catch (AiProviderException e) {
            throw new ResponseStatusException(e.toHttpStatus(), e.getMessage(), e);
        }
    }
}
