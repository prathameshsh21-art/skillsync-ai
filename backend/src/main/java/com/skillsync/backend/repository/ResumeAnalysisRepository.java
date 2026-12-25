package com.skillsync.backend.repository;

import com.skillsync.backend.entity.Resume;
import com.skillsync.backend.entity.ResumeAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeAnalysisRepository extends JpaRepository<ResumeAnalysis, Long> {
    List<ResumeAnalysis> findByResumeOrderByAnalyzedAtDesc(Resume resume);
    Optional<ResumeAnalysis> findByIdAndResumeCandidateUserId(Long id, Long userId);
    long countByResume(Resume resume);
}
