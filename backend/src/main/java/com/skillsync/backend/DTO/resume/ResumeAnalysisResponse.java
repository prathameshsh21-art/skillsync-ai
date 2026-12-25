package com.skillsync.backend.DTO.resume;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class ResumeAnalysisResponse {

    private Long id;
    private Long resumeId;
    private String originalFilename;
    private Integer overallScore;
    private String scoreDisclaimer;
    private boolean jobDescriptionProvided;
    private String jobDescriptionSummary;
    private List<String> skillsIdentified;
    private List<String> missingSkills;
    private List<String> strengths;
    private List<String> weaknesses;
    private List<String> improvementSuggestions;
    private Map<String, String> sectionFeedback;
    private JobMatchFeedbackDto jobMatch;
    private String aiProvider;
    private String aiModel;
    private boolean fallbackUsed;
    private LocalDateTime analyzedAt;
    private String processingStatus;

    public ResumeAnalysisResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getResumeId() {
        return resumeId;
    }

    public void setResumeId(Long resumeId) {
        this.resumeId = resumeId;
    }

    public String getOriginalFilename() {
        return originalFilename;
    }

    public void setOriginalFilename(String originalFilename) {
        this.originalFilename = originalFilename;
    }

    public Integer getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(Integer overallScore) {
        this.overallScore = overallScore;
    }

    public String getScoreDisclaimer() {
        return scoreDisclaimer;
    }

    public void setScoreDisclaimer(String scoreDisclaimer) {
        this.scoreDisclaimer = scoreDisclaimer;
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

    public List<String> getSkillsIdentified() {
        return skillsIdentified;
    }

    public void setSkillsIdentified(List<String> skillsIdentified) {
        this.skillsIdentified = skillsIdentified;
    }

    public List<String> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<String> missingSkills) {
        this.missingSkills = missingSkills;
    }

    public List<String> getStrengths() {
        return strengths;
    }

    public void setStrengths(List<String> strengths) {
        this.strengths = strengths;
    }

    public List<String> getWeaknesses() {
        return weaknesses;
    }

    public void setWeaknesses(List<String> weaknesses) {
        this.weaknesses = weaknesses;
    }

    public List<String> getImprovementSuggestions() {
        return improvementSuggestions;
    }

    public void setImprovementSuggestions(List<String> improvementSuggestions) {
        this.improvementSuggestions = improvementSuggestions;
    }

    public Map<String, String> getSectionFeedback() {
        return sectionFeedback;
    }

    public void setSectionFeedback(Map<String, String> sectionFeedback) {
        this.sectionFeedback = sectionFeedback;
    }

    public JobMatchFeedbackDto getJobMatch() {
        return jobMatch;
    }

    public void setJobMatch(JobMatchFeedbackDto jobMatch) {
        this.jobMatch = jobMatch;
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

    public LocalDateTime getAnalyzedAt() {
        return analyzedAt;
    }

    public void setAnalyzedAt(LocalDateTime analyzedAt) {
        this.analyzedAt = analyzedAt;
    }

    public String getProcessingStatus() {
        return processingStatus;
    }

    public void setProcessingStatus(String processingStatus) {
        this.processingStatus = processingStatus;
    }
}
