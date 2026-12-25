package com.skillsync.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "resume_analyses")
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    @Column(nullable = false)
    private Integer overallScore;

    @Column(nullable = false, length = 500)
    private String scoreDisclaimer;

    @Column(nullable = false)
    private boolean jobDescriptionProvided;

    @Column(length = 500)
    private String jobDescriptionSummary;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String skillsIdentifiedJson;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String missingSkillsJson;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String strengthsJson;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String weaknessesJson;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String improvementSuggestionsJson;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String sectionFeedbackJson;

    @Column(columnDefinition = "LONGTEXT")
    private String jobMatchJson;

    @Column(nullable = false, length = 64)
    private String aiProvider;

    @Column(nullable = false, length = 128)
    private String aiModel;

    @Column(nullable = false)
    private boolean fallbackUsed;

    @Column(nullable = false)
    private LocalDateTime analyzedAt;

    @Column(nullable = false, length = 32)
    private String processingStatus;

    public ResumeAnalysis() {
    }

    @PrePersist
    public void prePersist() {
        if (this.analyzedAt == null) {
            this.analyzedAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Resume getResume() {
        return resume;
    }

    public void setResume(Resume resume) {
        this.resume = resume;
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

    public String getSkillsIdentifiedJson() {
        return skillsIdentifiedJson;
    }

    public void setSkillsIdentifiedJson(String skillsIdentifiedJson) {
        this.skillsIdentifiedJson = skillsIdentifiedJson;
    }

    public String getMissingSkillsJson() {
        return missingSkillsJson;
    }

    public void setMissingSkillsJson(String missingSkillsJson) {
        this.missingSkillsJson = missingSkillsJson;
    }

    public String getStrengthsJson() {
        return strengthsJson;
    }

    public void setStrengthsJson(String strengthsJson) {
        this.strengthsJson = strengthsJson;
    }

    public String getWeaknessesJson() {
        return weaknessesJson;
    }

    public void setWeaknessesJson(String weaknessesJson) {
        this.weaknessesJson = weaknessesJson;
    }

    public String getImprovementSuggestionsJson() {
        return improvementSuggestionsJson;
    }

    public void setImprovementSuggestionsJson(String improvementSuggestionsJson) {
        this.improvementSuggestionsJson = improvementSuggestionsJson;
    }

    public String getSectionFeedbackJson() {
        return sectionFeedbackJson;
    }

    public void setSectionFeedbackJson(String sectionFeedbackJson) {
        this.sectionFeedbackJson = sectionFeedbackJson;
    }

    public String getJobMatchJson() {
        return jobMatchJson;
    }

    public void setJobMatchJson(String jobMatchJson) {
        this.jobMatchJson = jobMatchJson;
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
