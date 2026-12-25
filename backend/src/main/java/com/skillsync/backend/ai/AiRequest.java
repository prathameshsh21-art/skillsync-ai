package com.skillsync.backend.ai;

import java.util.Collections;
import java.util.List;

public class AiRequest {

    private final String systemInstruction;
    private final List<ChatTurn> conversationHistory;
    private final String userMessage;
    private final double temperature;
    private final int maxOutputTokens;

    public AiRequest(String systemInstruction, List<ChatTurn> conversationHistory, String userMessage) {
        this(systemInstruction, conversationHistory, userMessage, 0.7, 2048);
    }

    public AiRequest(String systemInstruction,
                     List<ChatTurn> conversationHistory,
                     String userMessage,
                     double temperature,
                     int maxOutputTokens) {
        this.systemInstruction = systemInstruction;
        this.conversationHistory = conversationHistory != null
                ? List.copyOf(conversationHistory)
                : Collections.emptyList();
        this.userMessage = userMessage;
        this.temperature = temperature;
        this.maxOutputTokens = maxOutputTokens;
    }

    public String getSystemInstruction() {
        return systemInstruction;
    }

    public List<ChatTurn> getConversationHistory() {
        return conversationHistory;
    }

    public String getUserMessage() {
        return userMessage;
    }

    public double getTemperature() {
        return temperature;
    }

    public int getMaxOutputTokens() {
        return maxOutputTokens;
    }

    public static class ChatTurn {
        private final String role; // "user" or "model" (normalized by each provider)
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
}
