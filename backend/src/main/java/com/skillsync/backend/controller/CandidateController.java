package com.skillsync.backend.controller;

import com.skillsync.backend.DTO.CandidateResponse;
import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.service.CandidateService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/candidate")
public class CandidateController {

    private final CandidateService candidateService;

    public CandidateController(CandidateService candidateService) {
        this.candidateService = candidateService;
    }

    private User requireUser(User user) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User is not authenticated");
        }
        return user;
    }

    // Create / update the authenticated user's own candidate profile
    @PostMapping
    public CandidateResponse saveCandidate(@AuthenticationPrincipal User user, @RequestBody Candidate candidate) {
        return CandidateResponse.from(candidateService.saveOrUpdateCandidateForUser(requireUser(user), candidate));
    }

    // Return only the authenticated user's candidate
    @GetMapping
    public List<CandidateResponse> getAllCandidates(@AuthenticationPrincipal User user) {
        return candidateService.getCandidateForUser(requireUser(user))
                .map(candidate -> List.of(CandidateResponse.from(candidate)))
                .orElseGet(List::of);
    }

    @GetMapping("/{id}")
    public CandidateResponse getCandidateById(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return CandidateResponse.from(candidateService.getCandidateForUser(requireUser(user), id));
    }

    @PutMapping("/{id}")
    public CandidateResponse updateCandidate(@AuthenticationPrincipal User user,
                                             @PathVariable Long id,
                                             @RequestBody Candidate candidate) {
        return CandidateResponse.from(candidateService.updateCandidateForUser(requireUser(user), id, candidate));
    }

    @DeleteMapping("/{id}")
    public String deleteCandidate(@AuthenticationPrincipal User user, @PathVariable Long id) {
        candidateService.deleteCandidateForUser(requireUser(user), id);
        return "Candidate deleted successfully";
    }
}
