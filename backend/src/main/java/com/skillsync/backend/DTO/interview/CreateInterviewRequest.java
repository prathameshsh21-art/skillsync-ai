package com.skillsync.backend.DTO.interview;

import com.skillsync.backend.entity.InterviewDifficulty;
import com.skillsync.backend.entity.InterviewMode;
import com.skillsync.backend.entity.InterviewType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CreateInterviewRequest {

    @NotBlank(message = "Target role is required.")
    @Size(max = 160, message = "Target role cannot exceed 160 characters.")
    private String targetRole;

    @NotNull(message = "Interview type is required.")
    private InterviewType interviewType;

    @NotNull(message = "Difficulty is required.")
    private InterviewDifficulty difficulty;

    private InterviewMode interactionMode = InterviewMode.TEXT;

    @Min(value = 3, message = "Question count must be between 3 and 10.")
    @Max(value = 10, message = "Question count must be between 3 and 10.")
    private Integer questionCount = 5;

    private Long resumeId;

    @Size(max = 6000, message = "Job description cannot exceed 6000 characters.")
    private String jobDescription;

    public CreateInterviewRequest() {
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
        return interactionMode != null ? interactionMode : InterviewMode.TEXT;
    }

    public void setInteractionMode(InterviewMode interactionMode) {
        this.interactionMode = interactionMode;
    }

    public Integer getQuestionCount() {
        return questionCount;
    }

    public void setQuestionCount(Integer questionCount) {
        this.questionCount = questionCount;
    }

    public Long getResumeId() {
        return resumeId;
    }

    public void setResumeId(Long resumeId) {
        this.resumeId = resumeId;
    }

    public String getJobDescription() {
        return jobDescription;
    }

    public void setJobDescription(String jobDescription) {
        this.jobDescription = jobDescription;
    }
}
