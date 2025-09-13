package com.quizcentral.backend.entity;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Entity
@Table(name = "quiz_attempts")
public class QuizAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id", nullable = false)
    @NotNull(message = "Quiz is required")
    private Quiz quiz;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @NotNull(message = "User is required")
    private User user;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String answersJson;

    @Column(nullable = false)
    @NotNull(message = "Score is required")
    @Min(value = 0, message = "Score must be non-negative")
    private Integer score;

    @CreationTimestamp
    @Column(name = "completed_at", nullable = false)
    private LocalDateTime completedAt;

    @Column(name = "time_spent", nullable = false)
    @NotNull(message = "Time spent is required")
    @Min(value = 0, message = "Time spent must be non-negative")
    private Integer timeSpent; // in seconds

    @Transient
    private Map<Long, Integer> answers = new HashMap<>();

    private static final ObjectMapper objectMapper = new ObjectMapper();

    // Constructors
    public QuizAttempt() {}

    public QuizAttempt(Quiz quiz, User user, Map<Long, Integer> answers, Integer score, Integer timeSpent) {
        this.quiz = quiz;
        this.user = user;
        this.answers = answers;
        this.score = score;
        this.timeSpent = timeSpent;
        this.setAnswersFromMap(answers);
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Quiz getQuiz() {
        return quiz;
    }

    public void setQuiz(Quiz quiz) {
        this.quiz = quiz;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Map<Long, Integer> getAnswers() {
        if (answers.isEmpty() && answersJson != null) {
            try {
                this.answers = objectMapper.readValue(answersJson, new TypeReference<Map<Long, Integer>>() {});
            } catch (JsonProcessingException e) {
                this.answers = new HashMap<>();
            }
        }
        return answers;
    }

    public void setAnswers(Map<Long, Integer> answers) {
        this.answers = answers;
        this.setAnswersFromMap(answers);
    }

    private void setAnswersFromMap(Map<Long, Integer> answers) {
        try {
            this.answersJson = objectMapper.writeValueAsString(answers);
        } catch (JsonProcessingException e) {
            this.answersJson = "{}";
        }
    }

    public String getAnswersJson() {
        return answersJson;
    }

    public void setAnswersJson(String answersJson) {
        this.answersJson = answersJson;
        try {
            this.answers = objectMapper.readValue(answersJson, new TypeReference<Map<Long, Integer>>() {});
        } catch (JsonProcessingException e) {
            this.answers = new HashMap<>();
        }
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

    @PrePersist
    @PreUpdate
    private void syncAnswersToJson() {
        if (answers != null && !answers.isEmpty()) {
            setAnswersFromMap(answers);
        }
    }

    @PostLoad
    private void loadAnswersFromJson() {
        if (answersJson != null) {
            try {
                this.answers = objectMapper.readValue(answersJson, new TypeReference<Map<Long, Integer>>() {});
            } catch (JsonProcessingException e) {
                this.answers = new HashMap<>();
            }
        }
    }

    @Override
    public String toString() {
        return "QuizAttempt{" +
                "id=" + id +
                ", score=" + score +
                ", completedAt=" + completedAt +
                ", timeSpent=" + timeSpent +
                '}';
    }
}
