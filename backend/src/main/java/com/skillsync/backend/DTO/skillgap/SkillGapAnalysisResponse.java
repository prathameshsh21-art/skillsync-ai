package com.skillsync.backend.DTO.skillgap;

import java.time.LocalDateTime;
import java.util.List;

public class SkillGapAnalysisResponse {

    private Long id;
    private Long sourceResumeId;
    private String sourceResumeFilename;
    private Long sourceResumeAnalysisId;
    private String targetRole;
    private boolean jobDescriptionProvided;
    private String jobDescriptionSummary;
    private List<MatchedSkillDto> matchedSkills;
    private List<UnderdevelopedSkillDto> underdevelopedSkills;
    private List<MissingSkillDto> missingSkills;
    private String summary;
    private String aiProvider;
    private String aiModel;
    private boolean fallbackUsed;
    private LocalDateTime createdAt;

    public SkillGapAnalysisResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public List<MatchedSkillDto> getMatchedSkills() {
        return matchedSkills;
    }

    public void setMatchedSkills(List<MatchedSkillDto> matchedSkills) {
        this.matchedSkills = matchedSkills;
    }

    public List<UnderdevelopedSkillDto> getUnderdevelopedSkills() {
        return underdevelopedSkills;
    }

    public void setUnderdevelopedSkills(List<UnderdevelopedSkillDto> underdevelopedSkills) {
        this.underdevelopedSkills = underdevelopedSkills;
    }

    public List<MissingSkillDto> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<MissingSkillDto> missingSkills) {
        this.missingSkills = missingSkills;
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
