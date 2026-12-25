package com.skillsync.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "interview_questions",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_interview_question_order", columnNames = {"session_id", "questionOrder"})
        }
)
public class InterviewQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private InterviewSession session;

    @Column(nullable = false)
    private Integer questionOrder;

    @Column(nullable = false, length = 1500)
    private String questionText;

    @Column(nullable = false, length = 160)
    private String topic;

    @Column(length = 500)
    private String evaluationFocus;

    @Column(columnDefinition = "LONGTEXT")
    private String candidateAnswer;

    private LocalDateTime answeredAt;

    @Column(nullable = false)
    private boolean evaluated = false;

    private Integer score; // 0 to 10

    @Column(columnDefinition = "LONGTEXT")
    private String criteriaScoresJson;

    @Column(columnDefinition = "LONGTEXT")
    private String strengthsJson;

    @Column(columnDefinition = "LONGTEXT")
    private String weaknessesJson;

    @Column(columnDefinition = "LONGTEXT")
    private String missingConceptsJson;

    @Column(columnDefinition = "LONGTEXT")
    private String suggestionsJson;

    @Column(columnDefinition = "LONGTEXT")
    private String suggestedAnswer;

    public InterviewQuestion() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public InterviewSession getSession() {
        return session;
    }

    public void setSession(InterviewSession session) {
        this.session = session;
    }

    public Integer getQuestionOrder() {
        return questionOrder;
    }

    public void setQuestionOrder(Integer questionOrder) {
        this.questionOrder = questionOrder;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getEvaluationFocus() {
        return evaluationFocus;
    }

    public void setEvaluationFocus(String evaluationFocus) {
        this.evaluationFocus = evaluationFocus;
    }

    public String getCandidateAnswer() {
        return candidateAnswer;
    }

    public void setCandidateAnswer(String candidateAnswer) {
        this.candidateAnswer = candidateAnswer;
    }

    public LocalDateTime getAnsweredAt() {
        return answeredAt;
    }

    public void setAnsweredAt(LocalDateTime answeredAt) {
        this.answeredAt = answeredAt;
    }

    public boolean isEvaluated() {
        return evaluated;
    }

    public void setEvaluated(boolean evaluated) {
        this.evaluated = evaluated;
    }

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public String getCriteriaScoresJson() {
        return criteriaScoresJson;
    }

    public void setCriteriaScoresJson(String criteriaScoresJson) {
        this.criteriaScoresJson = criteriaScoresJson;
    }

    public String getStrengthsJson() {
        return strengthsJson;
    }

    public void setStrengthsJson(String strengthsJson) {
        this.strengthsJson = strengthsJson;
    }

    public String getWeaknessesJson() {
        return weaknessesJson;
    }

    public void setWeaknessesJson(String weaknessesJson) {
        this.weaknessesJson = weaknessesJson;
    }

    public String getMissingConceptsJson() {
        return missingConceptsJson;
    }

    public void setMissingConceptsJson(String missingConceptsJson) {
        this.missingConceptsJson = missingConceptsJson;
    }

    public String getSuggestionsJson() {
        return suggestionsJson;
    }

    public void setSuggestionsJson(String suggestionsJson) {
        this.suggestionsJson = suggestionsJson;
    }

    public String getSuggestedAnswer() {
        return suggestedAnswer;
    }

    public void setSuggestedAnswer(String suggestedAnswer) {
        this.suggestedAnswer = suggestedAnswer;
    }
}
