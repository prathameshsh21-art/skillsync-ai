package com.skillsync.backend.controller;

import com.skillsync.backend.DTO.skillgap.AnalyzeSkillGapRequest;
import com.skillsync.backend.DTO.skillgap.SkillGapAnalysisResponse;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.service.SkillGapService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/skill-gaps")
public class SkillGapController {

    private final SkillGapService skillGapService;

    public SkillGapController(SkillGapService skillGapService) {
        this.skillGapService = skillGapService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<SkillGapAnalysisResponse> analyzeSkillGaps(
            @AuthenticationPrincipal User user,
            @RequestBody(required = false) AnalyzeSkillGapRequest request) {
        SkillGapAnalysisResponse response = skillGapService.analyzeSkillGaps(user, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public List<SkillGapAnalysisResponse> listSkillGapAnalyses(@AuthenticationPrincipal User user) {
        return skillGapService.listSkillGapAnalyses(user);
    }

    @GetMapping("/{id}")
    public SkillGapAnalysisResponse getSkillGapAnalysis(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        return skillGapService.getSkillGapAnalysis(user, id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteSkillGapAnalysis(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        skillGapService.deleteSkillGapAnalysis(user, id);
        return ResponseEntity.ok(Map.of(
                "message", "Skill gap analysis deleted successfully. Linked learning plans remain preserved.",
                "id", id
        ));
    }
}
