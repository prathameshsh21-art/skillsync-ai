package com.skillsync.backend.controller;

import com.skillsync.backend.DTO.interview.*;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.service.InterviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {

    private final InterviewService interviewService;

    public InterviewController(InterviewService interviewService) {
        this.interviewService = interviewService;
    }

    @PostMapping
    public ResponseEntity<InterviewSessionDetailResponse> createSession(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreateInterviewRequest request) {
        InterviewSessionDetailResponse response = interviewService.createSession(user, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public List<InterviewSessionSummaryResponse> listSessions(@AuthenticationPrincipal User user) {
        return interviewService.listSessions(user);
    }

    @GetMapping("/{sessionId}")
    public InterviewSessionDetailResponse getSession(
            @AuthenticationPrincipal User user,
            @PathVariable Long sessionId) {
        return interviewService.getSession(user, sessionId);
    }

    @PostMapping("/{sessionId}/questions/{questionId}/answer")
    public InterviewQuestionDto submitAnswer(
            @AuthenticationPrincipal User user,
            @PathVariable Long sessionId,
            @PathVariable Long questionId,
            @Valid @RequestBody(required = false) SubmitAnswerRequest request) {
        return interviewService.submitAnswer(user, sessionId, questionId, request);
    }

    @PostMapping("/{sessionId}/complete")
    public InterviewSessionDetailResponse completeSession(
            @AuthenticationPrincipal User user,
            @PathVariable Long sessionId) {
        return interviewService.completeSession(user, sessionId);
    }

    @PostMapping("/{sessionId}/abandon")
    public InterviewSessionSummaryResponse abandonSession(
            @AuthenticationPrincipal User user,
            @PathVariable Long sessionId) {
        return interviewService.abandonSession(user, sessionId);
    }

    @DeleteMapping("/{sessionId}")
    public ResponseEntity<Map<String, Object>> deleteSession(
            @AuthenticationPrincipal User user,
            @PathVariable Long sessionId) {
        interviewService.deleteSession(user, sessionId);
        return ResponseEntity.ok(Map.of(
                "message", "Interview session deleted successfully.",
                "id", sessionId
        ));
    }
}
