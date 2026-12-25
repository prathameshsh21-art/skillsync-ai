package com.skillsync.backend.controller;

import com.skillsync.backend.DTO.resume.AnalyzeResumeRequest;
import com.skillsync.backend.DTO.resume.ResumeAnalysisResponse;
import com.skillsync.backend.DTO.resume.ResumeResponse;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.service.ResumeService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    @PostMapping(value = "/resumes/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeResponse> uploadResume(
            @AuthenticationPrincipal User user,
            @RequestParam("file") MultipartFile file) {
        ResumeResponse response = resumeService.uploadResume(user, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/resumes")
    public ResponseEntity<List<ResumeResponse>> getResumes(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(resumeService.getResumesForUser(user));
    }

    @GetMapping("/resumes/{id}")
    public ResponseEntity<ResumeResponse> getResume(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        return ResponseEntity.ok(resumeService.getResumeForUser(user, id));
    }

    @GetMapping("/resumes/{id}/download")
    public ResponseEntity<Resource> downloadResume(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        ResumeService.DownloadPayload payload = resumeService.downloadResumeForUser(user, id);
        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(payload.getOriginalFilename(), StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.parseMediaType(payload.getContentType()))
                .body(payload.getResource());
    }

    @DeleteMapping("/resumes/{id}")
    public ResponseEntity<Map<String, Object>> deleteResume(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        resumeService.deleteResumeForUser(user, id);
        return ResponseEntity.ok(Map.of("message", "Resume deleted successfully", "id", id));
    }

    @PostMapping("/resumes/{id}/analyze")
    public ResponseEntity<ResumeAnalysisResponse> analyzeResume(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @Valid @RequestBody(required = false) AnalyzeResumeRequest request) {
        String jobDescription = request != null ? request.getJobDescription() : null;
        return ResponseEntity.ok(resumeService.analyzeResumeForUser(user, id, jobDescription));
    }

    @GetMapping("/resumes/{id}/analyses")
    public ResponseEntity<List<ResumeAnalysisResponse>> getResumeAnalyses(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        return ResponseEntity.ok(resumeService.getAnalysesForResume(user, id));
    }

    @GetMapping("/analyses/{analysisId}")
    public ResponseEntity<ResumeAnalysisResponse> getAnalysis(
            @AuthenticationPrincipal User user,
            @PathVariable Long analysisId) {
        return ResponseEntity.ok(resumeService.getAnalysisForUser(user, analysisId));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleResponseStatus(ResponseStatusException ex) {
        String message = ex.getReason() != null && !ex.getReason().isBlank()
                ? ex.getReason()
                : "Request could not be completed";
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message", message));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, String>> handleMaxUploadSize(MaxUploadSizeExceededException ex) {
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                .body(Map.of("message", "Resume file exceeds the maximum allowed upload size."));
    }

    @ExceptionHandler(MissingServletRequestPartException.class)
    public ResponseEntity<Map<String, String>> handleMissingPart(MissingServletRequestPartException ex) {
        return ResponseEntity.badRequest()
                .body(Map.of("message", "Resume file is required (multipart field 'file')."));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        String firstMessage = fieldErrors.values().stream()
                .findFirst()
                .orElse("Invalid request data");
        return ResponseEntity.badRequest().body(Map.of(
                "message", firstMessage,
                "errors", fieldErrors
        ));
    }
}
