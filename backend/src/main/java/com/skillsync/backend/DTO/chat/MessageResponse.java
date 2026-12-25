package com.skillsync.backend.DTO.chat;

import java.time.LocalDateTime;

public class MessageResponse {

    private Long id;
    private String sender;
    private String content;
    private Integer sequenceNumber;
    private LocalDateTime timestamp;
    private String provider;
    private Boolean fallbackUsed;

    public MessageResponse() {
    }

    public MessageResponse(Long id, String sender, String content, Integer sequenceNumber, LocalDateTime timestamp) {
        this(id, sender, content, sequenceNumber, timestamp, null, null);
    }

    public MessageResponse(Long id,
                           String sender,
                           String content,
                           Integer sequenceNumber,
                           LocalDateTime timestamp,
                           String provider,
                           Boolean fallbackUsed) {
        this.id = id;
        this.sender = sender;
        this.content = content;
        this.sequenceNumber = sequenceNumber;
        this.timestamp = timestamp;
        this.provider = provider;
        this.fallbackUsed = fallbackUsed;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSender() {
        return sender;
    }

    public void setSender(String sender) {
        this.sender = sender;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public Integer getSequenceNumber() {
        return sequenceNumber;
    }

    public void setSequenceNumber(Integer sequenceNumber) {
        this.sequenceNumber = sequenceNumber;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public Boolean getFallbackUsed() {
        return fallbackUsed;
    }

    public void setFallbackUsed(Boolean fallbackUsed) {
        this.fallbackUsed = fallbackUsed;
    }
}
