package com.skillsync.backend.repository;

import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.entity.InterviewSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InterviewSessionRepository extends JpaRepository<InterviewSession, Long> {
    List<InterviewSession> findByCandidateOrderByCreatedAtDesc(Candidate candidate);
    Optional<InterviewSession> findByIdAndCandidateUserId(Long id, Long userId);
}
