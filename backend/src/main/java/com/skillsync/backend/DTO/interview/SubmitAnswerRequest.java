package com.skillsync.backend.DTO.interview;

import jakarta.validation.constraints.Size;

public class SubmitAnswerRequest {

    @Size(max = 10000, message = "Answer cannot exceed 10000 characters.")
    private String answer;

    public SubmitAnswerRequest() {
    }

    public SubmitAnswerRequest(String answer) {
        this.answer = answer;
    }

    public String getAnswer() {
        return answer;
    }

    public void setAnswer(String answer) {
        this.answer = answer;
    }
}
