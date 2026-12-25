package com.skillsync.backend.DTO.skillgap;

import com.skillsync.backend.entity.LearningDifficulty;
import com.skillsync.backend.entity.LearningTaskStatus;

import java.time.LocalDateTime;

public class LearningTaskDto {

    private Long id;
    private Integer stepOrder;
    private String title;
    private String skillGapAddressed;
    private String gapConnectionReason;
    private LearningDifficulty difficultyLevel;
    private String milestoneLabel;
    private String practicalProjectOrExercise;
    private LearningTaskStatus status;
    private LocalDateTime updatedAt;

    public LearningTaskDto() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Integer getStepOrder() {
        return stepOrder;
    }

    public void setStepOrder(Integer stepOrder) {
        this.stepOrder = stepOrder;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSkillGapAddressed() {
        return skillGapAddressed;
    }

    public void setSkillGapAddressed(String skillGapAddressed) {
        this.skillGapAddressed = skillGapAddressed;
    }

    public String getGapConnectionReason() {
        return gapConnectionReason;
    }

    public void setGapConnectionReason(String gapConnectionReason) {
        this.gapConnectionReason = gapConnectionReason;
    }

    public LearningDifficulty getDifficultyLevel() {
        return difficultyLevel;
    }

    public void setDifficultyLevel(LearningDifficulty difficultyLevel) {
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

    public LearningTaskStatus getStatus() {
        return status;
    }

    public void setStatus(LearningTaskStatus status) {
        this.status = status;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
