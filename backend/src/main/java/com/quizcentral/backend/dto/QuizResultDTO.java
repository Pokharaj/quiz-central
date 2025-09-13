package com.quizcentral.backend.dto;

public class QuizResultDTO {
    
    private QuizDTO quiz;
    private QuizAttemptDTO attempt;
    private Integer correctAnswers;
    private Integer totalQuestions;
    private Double percentage;

    // Constructors
    public QuizResultDTO() {}

    public QuizResultDTO(QuizDTO quiz, QuizAttemptDTO attempt, Integer correctAnswers, 
                         Integer totalQuestions, Double percentage) {
        this.quiz = quiz;
        this.attempt = attempt;
        this.correctAnswers = correctAnswers;
        this.totalQuestions = totalQuestions;
        this.percentage = percentage;
    }

    // Getters and Setters
    public QuizDTO getQuiz() {
        return quiz;
    }

    public void setQuiz(QuizDTO quiz) {
        this.quiz = quiz;
    }

    public QuizAttemptDTO getAttempt() {
        return attempt;
    }

    public void setAttempt(QuizAttemptDTO attempt) {
        this.attempt = attempt;
    }

    public Integer getCorrectAnswers() {
        return correctAnswers;
    }

    public void setCorrectAnswers(Integer correctAnswers) {
        this.correctAnswers = correctAnswers;
    }

    public Integer getTotalQuestions() {
        return totalQuestions;
    }

    public void setTotalQuestions(Integer totalQuestions) {
        this.totalQuestions = totalQuestions;
    }

    public Double getPercentage() {
        return percentage;
    }

    public void setPercentage(Double percentage) {
        this.percentage = percentage;
    }
}
