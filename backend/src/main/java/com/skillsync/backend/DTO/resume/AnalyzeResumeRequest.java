package com.skillsync.backend.DTO.resume;

import jakarta.validation.constraints.Size;

public class AnalyzeResumeRequest {

    @Size(max = 8000, message = "Job description must not exceed 8000 characters")
    private String jobDescription;

    public AnalyzeResumeRequest() {
    }

    public AnalyzeResumeRequest(String jobDescription) {
        this.jobDescription = jobDescription;
    }

    public String getJobDescription() {
        return jobDescription;
    }

    public void setJobDescription(String jobDescription) {
        this.jobDescription = jobDescription;
    }
}
