package com.skillsync.backend.DTO.skillgap;

public class MatchedSkillDto {

    private String skill;
    private String evidenceSource;
    private String currentLevel;

    public MatchedSkillDto() {
    }

    public MatchedSkillDto(String skill, String evidenceSource, String currentLevel) {
        this.skill = skill;
        this.evidenceSource = evidenceSource;
        this.currentLevel = currentLevel;
    }

    public String getSkill() {
        return skill;
    }

    public void setSkill(String skill) {
        this.skill = skill;
    }

    public String getEvidenceSource() {
        return evidenceSource;
    }

    public void setEvidenceSource(String evidenceSource) {
        this.evidenceSource = evidenceSource;
    }

    public String getCurrentLevel() {
        return currentLevel;
    }

    public void setCurrentLevel(String currentLevel) {
        this.currentLevel = currentLevel;
    }
}
