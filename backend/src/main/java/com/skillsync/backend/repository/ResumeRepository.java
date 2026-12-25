package com.skillsync.backend.repository;

import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByCandidateOrderByUploadedAtDesc(Candidate candidate);
    Optional<Resume> findByIdAndCandidateUserId(Long id, Long userId);
}
