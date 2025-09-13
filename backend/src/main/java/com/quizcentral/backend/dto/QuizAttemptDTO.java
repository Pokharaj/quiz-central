package com.quizcentral.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.Map;

public class QuizAttemptDTO {
    
    private Long id;
    
    @NotNull(message = "Quiz ID is required")
    private Long quizId;
    
    @NotNull(message = "User ID is required")
    private Long userId;
    
    @NotNull(message = "Answers are required")
    private Map<Long, Integer> answers;
    
    @Min(value = 0, message = "Score must be non-negative")
    private Integer score;
    
    private LocalDateTime completedAt;
    
    @NotNull(message = "Time spent is required")
    @Min(value = 0, message = "Time spent must be non-negative")
    private Integer timeSpent; // in seconds

    // Constructors
    public QuizAttemptDTO() {}

    public QuizAttemptDTO(Long id, Long quizId, Long userId, Map<Long, Integer> answers, 
                          Integer score, LocalDateTime completedAt, Integer timeSpent) {
        this.id = id;
        this.quizId = quizId;
        this.userId = userId;
        this.answers = answers;
        this.score = score;
        this.completedAt = completedAt;
        this.timeSpent = timeSpent;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getQuizId() {
        return quizId;
    }

    public void setQuizId(Long quizId) {
        this.quizId = quizId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Map<Long, Integer> getAnswers() {
        return answers;
    }

    public void setAnswers(Map<Long, Integer> answers) {
        this.answers = answers;
    }

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public Integer getTimeSpent() {
        return timeSpent;
    }

    public void setTimeSpent(Integer timeSpent) {
        this.timeSpent = timeSpent;
    }
}
