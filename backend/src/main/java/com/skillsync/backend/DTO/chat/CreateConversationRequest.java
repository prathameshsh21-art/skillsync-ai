package com.skillsync.backend.DTO.chat;

import jakarta.validation.constraints.Size;

public class CreateConversationRequest {

    @Size(max = 255, message = "Title cannot exceed 255 characters")
    private String title;

    private String initialMessage;

    private LearningMentorContextRequest mentorContext;

    public CreateConversationRequest() {
    }

    public CreateConversationRequest(String title, String initialMessage) {
        this.title = title;
        this.initialMessage = initialMessage;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getInitialMessage() {
        return initialMessage;
    }

    public void setInitialMessage(String initialMessage) {
        this.initialMessage = initialMessage;
    }

    public LearningMentorContextRequest getMentorContext() {
        return mentorContext;
    }

    public void setMentorContext(LearningMentorContextRequest mentorContext) {
        this.mentorContext = mentorContext;
    }
}
