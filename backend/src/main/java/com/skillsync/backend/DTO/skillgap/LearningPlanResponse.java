package com.skillsync.backend.DTO.skillgap;

import java.time.LocalDateTime;
import java.util.List;

public class LearningPlanResponse {

    private Long id;
    private Long skillGapAnalysisId;
    private String title;
    private String targetRole;
    private String overview;
    private String disclaimer;
    private int totalTasks;
    private int notStartedTasks;
    private int inProgressTasks;
    private int completedTasks;
    private int completionPercent;
    private String aiProvider;
    private String aiModel;
    private boolean fallbackUsed;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<LearningTaskDto> tasks;

    public LearningPlanResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getSkillGapAnalysisId() {
        return skillGapAnalysisId;
    }

    public void setSkillGapAnalysisId(Long skillGapAnalysisId) {
        this.skillGapAnalysisId = skillGapAnalysisId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getTargetRole() {
        return targetRole;
    }

    public void setTargetRole(String targetRole) {
        this.targetRole = targetRole;
    }

    public String getOverview() {
        return overview;
    }

    public void setOverview(String overview) {
        this.overview = overview;
    }

    public String getDisclaimer() {
        return disclaimer;
    }

    public void setDisclaimer(String disclaimer) {
        this.disclaimer = disclaimer;
    }

    public int getTotalTasks() {
        return totalTasks;
    }

    public void setTotalTasks(int totalTasks) {
        this.totalTasks = totalTasks;
    }

    public int getNotStartedTasks() {
        return notStartedTasks;
    }

    public void setNotStartedTasks(int notStartedTasks) {
        this.notStartedTasks = notStartedTasks;
    }

    public int getInProgressTasks() {
        return inProgressTasks;
    }

    public void setInProgressTasks(int inProgressTasks) {
        this.inProgressTasks = inProgressTasks;
    }

    public int getCompletedTasks() {
        return completedTasks;
    }

    public void setCompletedTasks(int completedTasks) {
        this.completedTasks = completedTasks;
    }

    public int getCompletionPercent() {
        return completionPercent;
    }

    public void setCompletionPercent(int completionPercent) {
        this.completionPercent = completionPercent;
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

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public List<LearningTaskDto> getTasks() {
        return tasks;
    }

    public void setTasks(List<LearningTaskDto> tasks) {
        this.tasks = tasks;
    }
}
