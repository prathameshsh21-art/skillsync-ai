package com.skillsync.backend.repository;

import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.entity.SkillGapAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SkillGapAnalysisRepository extends JpaRepository<SkillGapAnalysis, Long> {
    List<SkillGapAnalysis> findByCandidateOrderByCreatedAtDesc(Candidate candidate);
    Optional<SkillGapAnalysis> findByIdAndCandidateUserId(Long id, Long userId);
}
