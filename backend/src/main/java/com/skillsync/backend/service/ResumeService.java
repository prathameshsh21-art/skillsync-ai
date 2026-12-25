package com.skillsync.backend.service;

import com.skillsync.backend.DTO.resume.ResumeAnalysisResponse;
import com.skillsync.backend.DTO.resume.ResumeResponse;
import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.entity.Resume;
import com.skillsync.backend.entity.ResumeAnalysis;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.ResumeAnalysisRepository;
import com.skillsync.backend.repository.ResumeRepository;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final CandidateRepository candidateRepository;
    private final ResumeStorageService storageService;
    private final ResumeParserService parserService;
    private final ResumeAnalysisService analysisService;

    public ResumeService(ResumeRepository resumeRepository,
                         ResumeAnalysisRepository resumeAnalysisRepository,
                         CandidateRepository candidateRepository,
                         ResumeStorageService storageService,
                         ResumeParserService parserService,
                         ResumeAnalysisService analysisService) {
        this.resumeRepository = resumeRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.candidateRepository = candidateRepository;
        this.storageService = storageService;
        this.parserService = parserService;
        this.analysisService = analysisService;
    }

    @Transactional
    public ResumeResponse uploadResume(User user, MultipartFile file) {
        User authenticatedUser = requireUser(user);
        ResumeStorageService.ValidatedUpload validated = storageService.validateAndRead(file);

        // Extract text first so corrupted or empty/image-only files fail before persisting anything.
        String extractedText = parserService.extractText(validated.getBytes(), validated.getFileType());

        Candidate candidate = findOrCreateCandidate(authenticatedUser);
        String storedFilename = storageService.store(validated.getBytes(), validated.getFileType());

        try {
            Resume resume = new Resume();
            resume.setCandidate(candidate);
            resume.setOriginalFilename(validated.getOriginalFilename());
            resume.setStoredFilename(storedFilename);
            resume.setFileType(validated.getFileType());
            resume.setContentType(validated.getContentType());
            resume.setFileSize((long) validated.getBytes().length);
            resume.setProcessingStatus("PARSED");
            resume.setExtractedText(extractedText);

            Resume saved = resumeRepository.save(resume);

            candidate.setResumePath(saved.getOriginalFilename());
            candidateRepository.save(candidate);

            return ResumeResponse.from(saved, 0L);
        } catch (RuntimeException e) {
            storageService.deleteIfExists(storedFilename);
            throw e;
        }
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> getResumesForUser(User user) {
        User authenticatedUser = requireUser(user);
        return candidateRepository.findByUser(authenticatedUser)
                .map(candidate -> resumeRepository.findByCandidateOrderByUploadedAtDesc(candidate).stream()
                        .map(resume -> ResumeResponse.from(resume, resumeAnalysisRepository.countByResume(resume)))
                        .collect(Collectors.toList()))
                .orElseGet(List::of);
    }

    @Transactional(readOnly = true)
    public ResumeResponse getResumeForUser(User user, Long resumeId) {
        Resume resume = getOwnedResume(user, resumeId);
        return ResumeResponse.from(resume, resumeAnalysisRepository.countByResume(resume));
    }

    @Transactional(readOnly = true)
    public DownloadPayload downloadResumeForUser(User user, Long resumeId) {
        Resume resume = getOwnedResume(user, resumeId);
        Resource resource = storageService.loadAsResource(resume.getStoredFilename());
        return new DownloadPayload(resource, resume.getOriginalFilename(), resume.getContentType());
    }

    @Transactional
    public void deleteResumeForUser(User user, Long resumeId) {
        Resume resume = getOwnedResume(user, resumeId);
        Candidate candidate = resume.getCandidate();
        String storedFilename = resume.getStoredFilename();
        String deletedOriginalName = resume.getOriginalFilename();

        resumeRepository.delete(resume);
        resumeRepository.flush();
        storageService.deleteIfExists(storedFilename);

        if (candidate != null && deletedOriginalName.equals(candidate.getResumePath())) {
            List<Resume> remaining = resumeRepository.findByCandidateOrderByUploadedAtDesc(candidate);
            candidate.setResumePath(remaining.isEmpty() ? null : remaining.get(0).getOriginalFilename());
            candidateRepository.save(candidate);
        }
    }

    public ResumeAnalysisResponse analyzeResumeForUser(User user, Long resumeId, String jobDescription) {
        Resume resume = getOwnedResume(user, resumeId);
        return analysisService.analyzeAndSave(resume, resume.getCandidate(), jobDescription);
    }

    @Transactional(readOnly = true)
    public List<ResumeAnalysisResponse> getAnalysesForResume(User user, Long resumeId) {
        Resume resume = getOwnedResume(user, resumeId);
        return resumeAnalysisRepository.findByResumeOrderByAnalyzedAtDesc(resume).stream()
                .map(analysisService::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ResumeAnalysisResponse getAnalysisForUser(User user, Long analysisId) {
        User authenticatedUser = requireUser(user);
        ResumeAnalysis analysis = resumeAnalysisRepository.findByIdAndResumeCandidateUserId(analysisId, authenticatedUser.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume analysis not found or access denied"));
        return analysisService.toResponse(analysis);
    }

    private Resume getOwnedResume(User user, Long resumeId) {
        User authenticatedUser = requireUser(user);
        return resumeRepository.findByIdAndCandidateUserId(resumeId, authenticatedUser.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume not found or access denied"));
    }

    private Candidate findOrCreateCandidate(User user) {
        return candidateRepository.findByUser(user).orElseGet(() -> {
            Candidate candidate = new Candidate();
            candidate.setUser(user);
            candidate.setFullName(user.getName() != null && !user.getName().isBlank() ? user.getName() : "Candidate");
            candidate.setPhone("");
            candidate.setCollege("");
            candidate.setDegree("");
            candidate.setBranch("");
            return candidateRepository.save(candidate);
        });
    }

    private User requireUser(User user) {
        if (user == null || user.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User is not authenticated");
        }
        return user;
    }

    public static class DownloadPayload {
        private final Resource resource;
        private final String originalFilename;
        private final String contentType;

        public DownloadPayload(Resource resource, String originalFilename, String contentType) {
            this.resource = resource;
            this.originalFilename = originalFilename;
            this.contentType = contentType;
        }

        public Resource getResource() {
            return resource;
        }

        public String getOriginalFilename() {
            return originalFilename;
        }

        public String getContentType() {
            return contentType;
        }
    }
}
