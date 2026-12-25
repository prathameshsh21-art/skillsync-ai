package com.skillsync.backend.DTO;

import com.skillsync.backend.entity.Candidate;

public class CandidateResponse {

    private Long id;
    private String fullName;
    private String phone;
    private String college;
    private String degree;
    private String branch;
    private Double cgpa;
    private Integer graduationYear;
    private String currentDomain;
    private String targetDomain;
    private Double experienceYears;
    private Double careerGapYears;
    private String skills;
    private String linkedinUrl;
    private String githubUrl;
    private String resumePath;

    public CandidateResponse() {
    }

    public static CandidateResponse from(Candidate candidate) {
        CandidateResponse response = new CandidateResponse();
        response.id = candidate.getId();
        response.fullName = candidate.getFullName();
        response.phone = candidate.getPhone();
        response.college = candidate.getCollege();
        response.degree = candidate.getDegree();
        response.branch = candidate.getBranch();
        response.cgpa = candidate.getCgpa();
        response.graduationYear = candidate.getGraduationYear();
        response.currentDomain = candidate.getCurrentDomain();
        response.targetDomain = candidate.getTargetDomain();
        response.experienceYears = candidate.getExperienceYears();
        response.careerGapYears = candidate.getCareerGapYears();
        response.skills = candidate.getSkills();
        response.linkedinUrl = candidate.getLinkedinUrl();
        response.githubUrl = candidate.getGithubUrl();
        response.resumePath = candidate.getResumePath();
        return response;
    }

    public Long getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getPhone() {
        return phone;
    }

    public String getCollege() {
        return college;
    }

    public String getDegree() {
        return degree;
    }

    public String getBranch() {
        return branch;
    }

    public Double getCgpa() {
        return cgpa;
    }

    public Integer getGraduationYear() {
        return graduationYear;
    }

    public String getCurrentDomain() {
        return currentDomain;
    }

    public String getTargetDomain() {
        return targetDomain;
    }

    public Double getExperienceYears() {
        return experienceYears;
    }

    public Double getCareerGapYears() {
        return careerGapYears;
    }

    public String getSkills() {
        return skills;
    }

    public String getLinkedinUrl() {
        return linkedinUrl;
    }

    public String getGithubUrl() {
        return githubUrl;
    }

    public String getResumePath() {
        return resumePath;
    }
}
