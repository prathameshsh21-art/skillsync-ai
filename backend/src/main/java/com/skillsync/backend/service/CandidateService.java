package com.skillsync.backend.service;

import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.repository.CandidateRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

@Service
public class CandidateService {

    private final CandidateRepository candidateRepository;

    public CandidateService(CandidateRepository candidateRepository) {
        this.candidateRepository = candidateRepository;
    }

    public Optional<Candidate> getCandidateForUser(User user) {
        requireUser(user);
        return candidateRepository.findByUser(user);
    }

    public Candidate getCandidateForUser(User user, Long id) {
        return getOwnedCandidate(user, id);
    }

    @Transactional
    public Candidate saveOrUpdateCandidateForUser(User user, Candidate candidateData) {
        User authenticatedUser = requireUser(user);

        Candidate candidate = candidateRepository.findByUser(authenticatedUser)
                .orElse(new Candidate());

        candidate.setUser(authenticatedUser);
        applyProfileFields(candidate, candidateData, authenticatedUser);

        return candidateRepository.save(candidate);
    }

    @Transactional
    public Candidate updateCandidateForUser(User user, Long id, Candidate updatedCandidate) {
        Candidate candidate = getOwnedCandidate(user, id);
        applyProfileFields(candidate, updatedCandidate, user);
        return candidateRepository.save(candidate);
    }

    @Transactional
    public void deleteCandidateForUser(User user, Long id) {
        Candidate candidate = getOwnedCandidate(user, id);
        candidateRepository.delete(candidate);
    }

    private Candidate getOwnedCandidate(User user, Long id) {
        User authenticatedUser = requireUser(user);
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(this::notFound);

        User owner = candidate.getUser();
        if (owner == null || owner.getId() == null || !owner.getId().equals(authenticatedUser.getId())) {
            throw notFound();
        }
        return candidate;
    }

    private void applyProfileFields(Candidate candidate, Candidate candidateData, User user) {
        candidate.setFullName(candidateData.getFullName() != null && !candidateData.getFullName().isBlank()
                ? candidateData.getFullName()
                : (user.getName() != null && !user.getName().isBlank() ? user.getName() : "Candidate"));
        candidate.setPhone(candidateData.getPhone() != null ? candidateData.getPhone() : "");
        candidate.setCollege(candidateData.getCollege() != null ? candidateData.getCollege() : "");
        candidate.setDegree(candidateData.getDegree() != null ? candidateData.getDegree() : "");
        candidate.setBranch(candidateData.getBranch() != null ? candidateData.getBranch() : "");
        candidate.setCgpa(candidateData.getCgpa());
        candidate.setGraduationYear(candidateData.getGraduationYear());
        candidate.setCurrentDomain(candidateData.getCurrentDomain());
        candidate.setTargetDomain(candidateData.getTargetDomain());
        candidate.setExperienceYears(candidateData.getExperienceYears());
        candidate.setCareerGapYears(candidateData.getCareerGapYears());
        candidate.setSkills(candidateData.getSkills());
        candidate.setLinkedinUrl(candidateData.getLinkedinUrl());
        candidate.setGithubUrl(candidateData.getGithubUrl());
        if (candidateData.getResumePath() != null) {
            String trimmedResumePath = candidateData.getResumePath().trim();
            candidate.setResumePath(trimmedResumePath.isEmpty() ? null : trimmedResumePath);
        }
    }

    private User requireUser(User user) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User is not authenticated");
        }
        return user;
    }

    private ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Candidate not found or access denied");
    }
}
