package com.skillsync.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "conversations")
public class Conversation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String status = "ACTIVE";

    @Column(nullable = false, length = 32)
    private String conversationType = "GENERAL";

    @Column(length = 160)
    private String mentorSkill;

    @Column(length = 160)
    private String mentorTargetRole;

    @Column(length = 64)
    private String mentorProficiency;

    @Column(length = 64)
    private String mentorLanguage;

    @Column(length = 64)
    private String mentorStage;

    @Column(columnDefinition = "LONGTEXT")
    private String mentorContextJson;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "conversation", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sequenceNumber ASC")
    private List<ConversationMessage> messages = new ArrayList<>();

    public Conversation() {
    }

    public Conversation(User user, String title) {
        this.user = user;
        this.title = title;
        this.status = "ACTIVE";
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.updatedAt == null) {
            this.updatedAt = LocalDateTime.now();
        }
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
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

    public List<ConversationMessage> getMessages() {
        return messages;
    }

    public void setMessages(List<ConversationMessage> messages) {
        this.messages = messages;
    }

    public void addMessage(ConversationMessage message) {
        messages.add(message);
        message.setConversation(this);
    }

    public String getConversationType() {
        return conversationType;
    }

    public void setConversationType(String conversationType) {
        this.conversationType = conversationType;
    }

    public String getMentorSkill() {
        return mentorSkill;
    }

    public void setMentorSkill(String mentorSkill) {
        this.mentorSkill = mentorSkill;
    }

    public String getMentorTargetRole() {
        return mentorTargetRole;
    }

    public void setMentorTargetRole(String mentorTargetRole) {
        this.mentorTargetRole = mentorTargetRole;
    }

    public String getMentorProficiency() {
        return mentorProficiency;
    }

    public void setMentorProficiency(String mentorProficiency) {
        this.mentorProficiency = mentorProficiency;
    }

    public String getMentorLanguage() {
        return mentorLanguage;
    }

    public void setMentorLanguage(String mentorLanguage) {
        this.mentorLanguage = mentorLanguage;
    }

    public String getMentorStage() {
        return mentorStage;
    }

    public void setMentorStage(String mentorStage) {
        this.mentorStage = mentorStage;
    }

    public String getMentorContextJson() {
        return mentorContextJson;
    }

    public void setMentorContextJson(String mentorContextJson) {
        this.mentorContextJson = mentorContextJson;
    }
}
