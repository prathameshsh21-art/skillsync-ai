package com.skillsync.backend.DTO.chat;

import java.time.LocalDateTime;
import java.util.List;

public class ConversationDetailResponse {

    private Long id;
    private String title;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<MessageResponse> messages;
    private String conversationType;
    private LearningMentorContextResponse mentorContext;

    public ConversationDetailResponse() {
    }

    public ConversationDetailResponse(Long id, String title, String status, LocalDateTime createdAt, LocalDateTime updatedAt, List<MessageResponse> messages) {
        this(id, title, status, createdAt, updatedAt, messages, "GENERAL", null);
    }

    public ConversationDetailResponse(Long id,
                                      String title,
                                      String status,
                                      LocalDateTime createdAt,
                                      LocalDateTime updatedAt,
                                      List<MessageResponse> messages,
                                      String conversationType,
                                      LearningMentorContextResponse mentorContext) {
        this.id = id;
        this.title = title;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.messages = messages;
        this.conversationType = conversationType;
        this.mentorContext = mentorContext;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public List<MessageResponse> getMessages() {
        return messages;
    }

    public void setMessages(List<MessageResponse> messages) {
        this.messages = messages;
    }

    public String getConversationType() {
        return conversationType;
    }

    public void setConversationType(String conversationType) {
        this.conversationType = conversationType;
    }

    public LearningMentorContextResponse getMentorContext() {
        return mentorContext;
    }

    public void setMentorContext(LearningMentorContextResponse mentorContext) {
        this.mentorContext = mentorContext;
    }
}
