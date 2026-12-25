package com.skillsync.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "learning_tasks")
public class LearningTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "learning_plan_id", nullable = false)
    private LearningPlan learningPlan;

    @Column(nullable = false)
    private Integer stepOrder;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 150)
    private String skillGapAddressed;

    @Column(nullable = false, length = 800)
    private String gapConnectionReason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private LearningDifficulty difficultyLevel;

    @Column(nullable = false, length = 120)
    private String milestoneLabel;

    @Column(nullable = false, length = 1000)
    private String practicalProjectOrExercise;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private LearningTaskStatus status = LearningTaskStatus.NOT_STARTED;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public LearningTask() {
    }

    @PrePersist
    @PreUpdate
    public void touchUpdatedAt() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LearningPlan getLearningPlan() {
        return learningPlan;
    }

    public void setLearningPlan(LearningPlan learningPlan) {
        this.learningPlan = learningPlan;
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
