package com.quizcentral.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.Map;

public class SubmitQuizRequestDTO {
    
    @NotNull(message = "Quiz ID is required")
    private Long quizId;
    
    @NotNull(message = "Answers are required")
    private Map<Long, Integer> answers;
    
    @Min(value = 0, message = "Time spent must be non-negative")
    private Integer timeSpent; // in seconds

    // For simplified frontend integration, use userId from a header or session
    // For now, we'll use a default mock user
    private Long userId = 1L; // Default to mock user

    // Constructors
    public SubmitQuizRequestDTO() {}

    public SubmitQuizRequestDTO(Long quizId, Map<Long, Integer> answers, Integer timeSpent) {
        this.quizId = quizId;
        this.answers = answers;
        this.timeSpent = timeSpent;
    }

    // Getters and Setters
    public Long getQuizId() {
        return quizId;
    }

    public void setQuizId(Long quizId) {
        this.quizId = quizId;
    }

    public Map<Long, Integer> getAnswers() {
        return answers;
    }

    public void setAnswers(Map<Long, Integer> answers) {
        this.answers = answers;
    }

    public Integer getTimeSpent() {
        return timeSpent;
    }

    public void setTimeSpent(Integer timeSpent) {
        this.timeSpent = timeSpent;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}
