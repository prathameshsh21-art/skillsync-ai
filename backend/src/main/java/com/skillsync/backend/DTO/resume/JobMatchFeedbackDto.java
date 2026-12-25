package com.skillsync.backend.DTO.resume;

import java.util.List;

public class JobMatchFeedbackDto {

    private List<String> matchingSkills;
    private List<String> missingSkills;
    private List<String> relevantKeywords;
    private String experienceAlignment;
    private List<String> areasToImprove;
    private List<String> tailoringRecommendations;

    public JobMatchFeedbackDto() {
    }

    public List<String> getMatchingSkills() {
        return matchingSkills;
    }

    public void setMatchingSkills(List<String> matchingSkills) {
        this.matchingSkills = matchingSkills;
    }

    public List<String> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<String> missingSkills) {
        this.missingSkills = missingSkills;
    }

    public List<String> getRelevantKeywords() {
        return relevantKeywords;
    }

    public void setRelevantKeywords(List<String> relevantKeywords) {
        this.relevantKeywords = relevantKeywords;
    }

    public String getExperienceAlignment() {
        return experienceAlignment;
    }

    public void setExperienceAlignment(String experienceAlignment) {
        this.experienceAlignment = experienceAlignment;
    }

    public List<String> getAreasToImprove() {
        return areasToImprove;
    }

    public void setAreasToImprove(List<String> areasToImprove) {
        this.areasToImprove = areasToImprove;
    }

    public List<String> getTailoringRecommendations() {
        return tailoringRecommendations;
    }

    public void setTailoringRecommendations(List<String> tailoringRecommendations) {
        this.tailoringRecommendations = tailoringRecommendations;
    }
}
