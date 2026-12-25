package com.skillsync.backend.DTO.interview;

import java.util.List;

public class InterviewFinalReportDto {

    private List<String> strongestAreas;
    private List<String> areasToImprove;
    private List<String> recommendedNextSteps;

    public InterviewFinalReportDto() {
    }

    public List<String> getStrongestAreas() {
        return strongestAreas;
    }

    public void setStrongestAreas(List<String> strongestAreas) {
        this.strongestAreas = strongestAreas;
    }

    public List<String> getAreasToImprove() {
        return areasToImprove;
    }

    public void setAreasToImprove(List<String> areasToImprove) {
        this.areasToImprove = areasToImprove;
    }

    public List<String> getRecommendedNextSteps() {
        return recommendedNextSteps;
    }

    public void setRecommendedNextSteps(List<String> recommendedNextSteps) {
        this.recommendedNextSteps = recommendedNextSteps;
    }
}
