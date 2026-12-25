package com.skillsync.backend.DTO.skillgap;

import jakarta.validation.constraints.NotNull;

public class GenerateLearningPlanRequest {

    @NotNull(message = "skillGapAnalysisId is required.")
    private Long skillGapAnalysisId;

    private String focusMode; // ALL or HIGH_PRIORITY

    public GenerateLearningPlanRequest() {
    }

    public Long getSkillGapAnalysisId() {
        return skillGapAnalysisId;
    }

    public void setSkillGapAnalysisId(Long skillGapAnalysisId) {
        this.skillGapAnalysisId = skillGapAnalysisId;
    }

    public String getFocusMode() {
        return focusMode;
    }

    public void setFocusMode(String focusMode) {
        this.focusMode = focusMode;
    }
}
