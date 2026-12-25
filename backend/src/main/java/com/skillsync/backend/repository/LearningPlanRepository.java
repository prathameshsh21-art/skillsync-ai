package com.skillsync.backend.repository;

import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.entity.LearningPlan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LearningPlanRepository extends JpaRepository<LearningPlan, Long> {
    List<LearningPlan> findByCandidateOrderByCreatedAtDesc(Candidate candidate);
    Optional<LearningPlan> findByIdAndCandidateUserId(Long id, Long userId);
    List<LearningPlan> findBySkillGapAnalysisId(Long skillGapAnalysisId);
}
