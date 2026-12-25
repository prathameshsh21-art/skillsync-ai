package com.skillsync.backend.DTO.skillgap;

import com.skillsync.backend.entity.LearningTaskStatus;
import jakarta.validation.constraints.NotNull;

public class UpdateLearningTaskStatusRequest {

    @NotNull(message = "Task status is required.")
    private LearningTaskStatus status;

    public UpdateLearningTaskStatusRequest() {
    }

    public LearningTaskStatus getStatus() {
        return status;
    }

    public void setStatus(LearningTaskStatus status) {
        this.status = status;
    }
}
