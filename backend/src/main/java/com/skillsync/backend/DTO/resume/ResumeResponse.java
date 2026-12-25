package com.skillsync.backend.DTO.resume;

import com.skillsync.backend.entity.Resume;
import java.time.LocalDateTime;

public class ResumeResponse {

    private Long id;
    private String originalFilename;
    private String fileType;
    private String contentType;
    private Long fileSize;
    private LocalDateTime uploadedAt;
    private String processingStatus;
    private Integer extractedCharacterCount;
    private long analysisCount;

    public ResumeResponse() {
    }

    public static ResumeResponse from(Resume resume, long analysisCount) {
        ResumeResponse dto = new ResumeResponse();
        dto.id = resume.getId();
        dto.originalFilename = resume.getOriginalFilename();
        dto.fileType = resume.getFileType();
        dto.contentType = resume.getContentType();
        dto.fileSize = resume.getFileSize();
        dto.uploadedAt = resume.getUploadedAt();
        dto.processingStatus = resume.getProcessingStatus();
        dto.extractedCharacterCount = resume.getExtractedText() != null ? resume.getExtractedText().length() : 0;
        dto.analysisCount = analysisCount;
        return dto;
    }

    public Long getId() {
        return id;
    }

    public String getOriginalFilename() {
        return originalFilename;
    }

    public String getFileType() {
        return fileType;
    }

    public String getContentType() {
        return contentType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public String getProcessingStatus() {
        return processingStatus;
    }

    public Integer getExtractedCharacterCount() {
        return extractedCharacterCount;
    }

    public long getAnalysisCount() {
        return analysisCount;
    }
}
