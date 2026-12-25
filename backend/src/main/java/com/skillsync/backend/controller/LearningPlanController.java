package com.skillsync.backend.controller;

import com.skillsync.backend.DTO.skillgap.GenerateLearningPlanRequest;
import com.skillsync.backend.DTO.skillgap.LearningPlanResponse;
import com.skillsync.backend.DTO.skillgap.UpdateLearningTaskStatusRequest;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.service.LearningPlanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/learning-plans")
public class LearningPlanController {

    private final LearningPlanService learningPlanService;

    public LearningPlanController(LearningPlanService learningPlanService) {
        this.learningPlanService = learningPlanService;
    }

    @PostMapping("/generate")
    public ResponseEntity<LearningPlanResponse> generatePlan(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody GenerateLearningPlanRequest request) {
        LearningPlanResponse response = learningPlanService.generatePlan(user, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public List<LearningPlanResponse> listPlans(@AuthenticationPrincipal User user) {
        return learningPlanService.listPlans(user);
    }

    @GetMapping("/{planId}")
    public LearningPlanResponse getPlan(
            @AuthenticationPrincipal User user,
            @PathVariable Long planId) {
        return learningPlanService.getPlan(user, planId);
    }

    @PatchMapping("/tasks/{taskId}/status")
    public LearningPlanResponse updateTaskStatus(
            @AuthenticationPrincipal User user,
            @PathVariable Long taskId,
            @Valid @RequestBody UpdateLearningTaskStatusRequest request) {
        return learningPlanService.updateTaskStatus(user, taskId, request);
    }

    @DeleteMapping("/{planId}")
    public ResponseEntity<Map<String, Object>> deletePlan(
            @AuthenticationPrincipal User user,
            @PathVariable Long planId) {
        learningPlanService.deletePlan(user, planId);
        return ResponseEntity.ok(Map.of(
                "message", "Learning plan deleted successfully.",
                "id", planId
        ));
    }
}
