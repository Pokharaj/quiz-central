package com.quizcentral.backend.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "questions")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 1000)
    @NotBlank(message = "Question text is required")
    private String questionText;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String optionsJson;

    @Column(nullable = false)
    @NotNull(message = "Correct answer index is required")
    @Min(value = 0, message = "Correct answer index must be non-negative")
    private Integer correctAnswer;

    @Column(length = 1000)
    private String explanation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id", nullable = false)
    @JsonBackReference
    private Quiz quiz;

    @Transient
    private List<String> options = new ArrayList<>();

    private static final ObjectMapper objectMapper = new ObjectMapper();

    // Constructors
    public Question() {}

    public Question(String questionText, List<String> options, Integer correctAnswer, String explanation) {
        this.questionText = questionText;
        this.options = options;
        this.correctAnswer = correctAnswer;
        this.explanation = explanation;
        this.setOptionsFromList(options);
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public List<String> getOptions() {
        if (options.isEmpty() && optionsJson != null) {
            try {
                this.options = objectMapper.readValue(optionsJson, new TypeReference<List<String>>() {});
            } catch (JsonProcessingException e) {
                this.options = new ArrayList<>();
            }
        }
        return options;
    }

    public void setOptions(List<String> options) {
        this.options = options;
        this.setOptionsFromList(options);
    }

    private void setOptionsFromList(List<String> options) {
        try {
            this.optionsJson = objectMapper.writeValueAsString(options);
        } catch (JsonProcessingException e) {
            this.optionsJson = "[]";
        }
    }

    public String getOptionsJson() {
        return optionsJson;
    }

    public void setOptionsJson(String optionsJson) {
        this.optionsJson = optionsJson;
        try {
            this.options = objectMapper.readValue(optionsJson, new TypeReference<List<String>>() {});
        } catch (JsonProcessingException e) {
            this.options = new ArrayList<>();
        }
    }

    public Integer getCorrectAnswer() {
        return correctAnswer;
    }

    public void setCorrectAnswer(Integer correctAnswer) {
        this.correctAnswer = correctAnswer;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public Quiz getQuiz() {
        return quiz;
    }

    public void setQuiz(Quiz quiz) {
        this.quiz = quiz;
    }

    @PrePersist
    @PreUpdate
    private void syncOptionsToJson() {
        if (options != null && !options.isEmpty()) {
            setOptionsFromList(options);
        }
    }

    @PostLoad
    private void loadOptionsFromJson() {
        if (optionsJson != null) {
            try {
                this.options = objectMapper.readValue(optionsJson, new TypeReference<List<String>>() {});
            } catch (JsonProcessingException e) {
                this.options = new ArrayList<>();
            }
        }
    }

    @Override
    public String toString() {
        return "Question{" +
                "id=" + id +
                ", questionText='" + questionText + '\'' +
                ", correctAnswer=" + correctAnswer +
                ", explanation='" + explanation + '\'' +
                '}';
    }
}
