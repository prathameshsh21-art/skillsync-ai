package com.skillsync.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "skill_gap_analyses")
public class SkillGapAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", nullable = false)
    private Candidate candidate;

    // Reference IDs without hard FK to resumes/resume_analyses so Phase C resume deletion remains unaffected.
    private Long sourceResumeId;

    private String sourceResumeFilename;

    private Long sourceResumeAnalysisId;

    @Column(nullable = false, length = 160)
    private String targetRole;

    @Column(nullable = false)
    private boolean jobDescriptionProvided;

    @Column(length = 500)
    private String jobDescriptionSummary;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String matchedSkillsJson;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String underdevelopedSkillsJson;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String missingSkillsJson;

    @Column(nullable = false, length = 1500)
    private String summary;

    @Column(nullable = false, length = 64)
    private String aiProvider;

    @Column(nullable = false, length = 128)
    private String aiModel;

    @Column(nullable = false)
    private boolean fallbackUsed;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    public SkillGapAnalysis() {
    }

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Candidate getCandidate() {
        return candidate;
    }

    public void setCandidate(Candidate candidate) {
        this.candidate = candidate;
    }

    public Long getSourceResumeId() {
        return sourceResumeId;
    }

    public void setSourceResumeId(Long sourceResumeId) {
        this.sourceResumeId = sourceResumeId;
    }

    public String getSourceResumeFilename() {
        return sourceResumeFilename;
    }

    public void setSourceResumeFilename(String sourceResumeFilename) {
        this.sourceResumeFilename = sourceResumeFilename;
    }

    public Long getSourceResumeAnalysisId() {
        return sourceResumeAnalysisId;
    }

    public void setSourceResumeAnalysisId(Long sourceResumeAnalysisId) {
        this.sourceResumeAnalysisId = sourceResumeAnalysisId;
    }

    public String getTargetRole() {
        return targetRole;
    }

    public void setTargetRole(String targetRole) {
        this.targetRole = targetRole;
    }

    public boolean isJobDescriptionProvided() {
        return jobDescriptionProvided;
    }

    public void setJobDescriptionProvided(boolean jobDescriptionProvided) {
        this.jobDescriptionProvided = jobDescriptionProvided;
    }

    public String getJobDescriptionSummary() {
        return jobDescriptionSummary;
    }

    public void setJobDescriptionSummary(String jobDescriptionSummary) {
        this.jobDescriptionSummary = jobDescriptionSummary;
    }

    public String getMatchedSkillsJson() {
        return matchedSkillsJson;
    }

    public void setMatchedSkillsJson(String matchedSkillsJson) {
        this.matchedSkillsJson = matchedSkillsJson;
    }

    public String getUnderdevelopedSkillsJson() {
        return underdevelopedSkillsJson;
    }

    public void setUnderdevelopedSkillsJson(String underdevelopedSkillsJson) {
        this.underdevelopedSkillsJson = underdevelopedSkillsJson;
    }

    public String getMissingSkillsJson() {
        return missingSkillsJson;
    }

    public void setMissingSkillsJson(String missingSkillsJson) {
        this.missingSkillsJson = missingSkillsJson;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getAiProvider() {
        return aiProvider;
    }

    public void setAiProvider(String aiProvider) {
        this.aiProvider = aiProvider;
    }

    public String getAiModel() {
        return aiModel;
    }

    public void setAiModel(String aiModel) {
        this.aiModel = aiModel;
    }

    public boolean isFallbackUsed() {
        return fallbackUsed;
    }

    public void setFallbackUsed(boolean fallbackUsed) {
        this.fallbackUsed = fallbackUsed;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
