package com.skillsync.backend.DTO.interview;

import com.skillsync.backend.entity.InterviewDifficulty;
import com.skillsync.backend.entity.InterviewMode;
import com.skillsync.backend.entity.InterviewStatus;
import com.skillsync.backend.entity.InterviewType;

import java.time.LocalDateTime;

public class InterviewSessionSummaryResponse {

    private Long id;
    private String targetRole;
    private InterviewType interviewType;
    private InterviewDifficulty difficulty;
    private InterviewMode interactionMode;
    private Integer totalQuestions;
    private Integer evaluatedQuestions;
    private Integer currentQuestionIndex;
    private InterviewStatus status;
    private Integer overallScore;
    private String sourceResumeFilename;
    private boolean jobDescriptionProvided;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime completedAt;

    public InterviewSessionSummaryResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTargetRole() {
        return targetRole;
    }

    public void setTargetRole(String targetRole) {
        this.targetRole = targetRole;
    }

    public InterviewType getInterviewType() {
        return interviewType;
    }

    public void setInterviewType(InterviewType interviewType) {
        this.interviewType = interviewType;
    }

    public InterviewDifficulty getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(InterviewDifficulty difficulty) {
        this.difficulty = difficulty;
    }

    public InterviewMode getInteractionMode() {
        return interactionMode;
    }

    public void setInteractionMode(InterviewMode interactionMode) {
        this.interactionMode = interactionMode;
    }

    public Integer getTotalQuestions() {
        return totalQuestions;
    }

    public void setTotalQuestions(Integer totalQuestions) {
        this.totalQuestions = totalQuestions;
    }

    public Integer getEvaluatedQuestions() {
        return evaluatedQuestions;
    }

    public void setEvaluatedQuestions(Integer evaluatedQuestions) {
        this.evaluatedQuestions = evaluatedQuestions;
    }

    public Integer getCurrentQuestionIndex() {
        return currentQuestionIndex;
    }

    public void setCurrentQuestionIndex(Integer currentQuestionIndex) {
        this.currentQuestionIndex = currentQuestionIndex;
    }

    public InterviewStatus getStatus() {
        return status;
    }

    public void setStatus(InterviewStatus status) {
        this.status = status;
    }

    public Integer getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(Integer overallScore) {
        this.overallScore = overallScore;
    }

    public String getSourceResumeFilename() {
        return sourceResumeFilename;
    }

    public void setSourceResumeFilename(String sourceResumeFilename) {
        this.sourceResumeFilename = sourceResumeFilename;
    }

    public boolean isJobDescriptionProvided() {
        return jobDescriptionProvided;
    }

    public void setJobDescriptionProvided(boolean jobDescriptionProvided) {
        this.jobDescriptionProvided = jobDescriptionProvided;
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

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
}
