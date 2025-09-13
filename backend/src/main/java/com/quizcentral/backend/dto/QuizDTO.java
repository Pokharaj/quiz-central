package com.quizcentral.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;
import java.util.List;

public class QuizDTO {
    
    private Long id;
    
    @NotBlank(message = "Quiz title is required")
    @Size(max = 200, message = "Title must be at most 200 characters")
    private String title;
    
    @NotBlank(message = "Quiz description is required")
    @Size(max = 1000, message = "Description must be at most 1000 characters")
    private String description;
    
    @NotBlank(message = "Category is required")
    @Size(max = 100, message = "Category must be at most 100 characters")
    private String category;
    
    @NotNull(message = "Difficulty level is required")
    @Pattern(regexp = "easy|medium|hard", message = "Difficulty must be 'easy', 'medium', or 'hard'")
    private String difficulty;
    
    @NotNull(message = "Duration is required")
    @Min(value = 1, message = "Duration must be at least 1 minute")
    @Max(value = 180, message = "Duration must be at most 180 minutes")
    private Integer duration;
    
    @NotNull(message = "Questions are required")
    @NotEmpty(message = "Quiz must have at least one question")
    @Valid
    private List<QuestionDTO> questions;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Constructors
    public QuizDTO() {}

    public QuizDTO(Long id, String title, String description, String category, String difficulty, 
                   Integer duration, List<QuestionDTO> questions) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.category = category;
        this.difficulty = difficulty;
        this.duration = duration;
        this.questions = questions;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public Integer getDuration() {
        return duration;
    }

    public void setDuration(Integer duration) {
        this.duration = duration;
    }

    public List<QuestionDTO> getQuestions() {
        return questions;
    }

    public void setQuestions(List<QuestionDTO> questions) {
        this.questions = questions;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
