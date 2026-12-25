package com.skillsync.backend.repository;

import com.skillsync.backend.entity.LearningTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LearningTaskRepository extends JpaRepository<LearningTask, Long> {
    Optional<LearningTask> findByIdAndLearningPlanCandidateUserId(Long id, Long userId);
}
