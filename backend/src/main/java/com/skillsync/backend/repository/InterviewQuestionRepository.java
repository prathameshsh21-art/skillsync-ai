package com.skillsync.backend.repository;

import com.skillsync.backend.entity.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface InterviewQuestionRepository extends JpaRepository<InterviewQuestion, Long> {
    Optional<InterviewQuestion> findByIdAndSessionIdAndSessionCandidateUserId(Long id, Long sessionId, Long userId);
}
