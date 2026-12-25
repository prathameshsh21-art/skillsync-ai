package com.skillsync.backend.DTO.chat;

import java.util.List;

public class LearningMentorContextResponse {

    private String sourceType;
    private String skillName;
    private String targetRole;
    private String priority;
    private String whyItMatters;
    private String currentProficiency;
    private String targetProficiency;
    private Long skillGapAnalysisId;
    private Long learningPlanId;
    private Long learningTaskId;
    private String taskTitle;
    private String difficultyLevel;
    private String milestoneLabel;
    private String practicalProjectOrExercise;
    private String gapAddressed;
    private String selectedProficiency;
    private String preferredLanguage;
    private String mentorStage; // ASK_PROFICIENCY, ASK_LANGUAGE, RECOMMEND_RESOURCES, READY
    private boolean languageFallbackOffered;
    private List<String> availableLanguages;

    public LearningMentorContextResponse() {
    }

    public String getSourceType() {
        return sourceType;
    }

    public void setSourceType(String sourceType) {
        this.sourceType = sourceType;
    }

    public String getSkillName() {
        return skillName;
    }

    public void setSkillName(String skillName) {
        this.skillName = skillName;
    }

    public String getTargetRole() {
        return targetRole;
    }

    public void setTargetRole(String targetRole) {
        this.targetRole = targetRole;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public String getWhyItMatters() {
        return whyItMatters;
    }

    public void setWhyItMatters(String whyItMatters) {
        this.whyItMatters = whyItMatters;
    }

    public String getCurrentProficiency() {
        return currentProficiency;
    }

    public void setCurrentProficiency(String currentProficiency) {
        this.currentProficiency = currentProficiency;
    }

    public String getTargetProficiency() {
        return targetProficiency;
    }

    public void setTargetProficiency(String targetProficiency) {
        this.targetProficiency = targetProficiency;
    }

    public Long getSkillGapAnalysisId() {
        return skillGapAnalysisId;
    }

    public void setSkillGapAnalysisId(Long skillGapAnalysisId) {
        this.skillGapAnalysisId = skillGapAnalysisId;
    }

    public Long getLearningPlanId() {
        return learningPlanId;
    }

    public void setLearningPlanId(Long learningPlanId) {
        this.learningPlanId = learningPlanId;
    }

    public Long getLearningTaskId() {
        return learningTaskId;
    }

    public void setLearningTaskId(Long learningTaskId) {
        this.learningTaskId = learningTaskId;
    }

    public String getTaskTitle() {
        return taskTitle;
    }

    public void setTaskTitle(String taskTitle) {
        this.taskTitle = taskTitle;
    }

    public String getDifficultyLevel() {
        return difficultyLevel;
    }

    public void setDifficultyLevel(String difficultyLevel) {
        this.difficultyLevel = difficultyLevel;
    }

    public String getMilestoneLabel() {
        return milestoneLabel;
    }

    public void setMilestoneLabel(String milestoneLabel) {
        this.milestoneLabel = milestoneLabel;
    }

    public String getPracticalProjectOrExercise() {
        return practicalProjectOrExercise;
    }

    public void setPracticalProjectOrExercise(String practicalProjectOrExercise) {
        this.practicalProjectOrExercise = practicalProjectOrExercise;
    }

    public String getGapAddressed() {
        return gapAddressed;
    }

    public void setGapAddressed(String gapAddressed) {
        this.gapAddressed = gapAddressed;
    }

    public String getSelectedProficiency() {
        return selectedProficiency;
    }

    public void setSelectedProficiency(String selectedProficiency) {
        this.selectedProficiency = selectedProficiency;
    }

    public String getPreferredLanguage() {
        return preferredLanguage;
    }

    public void setPreferredLanguage(String preferredLanguage) {
        this.preferredLanguage = preferredLanguage;
    }

    public String getMentorStage() {
        return mentorStage;
    }

    public void setMentorStage(String mentorStage) {
        this.mentorStage = mentorStage;
    }

    public boolean isLanguageFallbackOffered() {
        return languageFallbackOffered;
    }

    public void setLanguageFallbackOffered(boolean languageFallbackOffered) {
        this.languageFallbackOffered = languageFallbackOffered;
    }

    public List<String> getAvailableLanguages() {
        return availableLanguages;
    }

    public void setAvailableLanguages(List<String> availableLanguages) {
        this.availableLanguages = availableLanguages;
    }
}
