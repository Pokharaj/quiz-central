package com.quizcentral.backend.controller;

import com.quizcentral.backend.dto.*;
import com.quizcentral.backend.service.QuizAttemptService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quiz-attempts")
@CrossOrigin(origins = "http://localhost:3000")
public class QuizAttemptController {

    private final QuizAttemptService quizAttemptService;

    @Autowired
    public QuizAttemptController(QuizAttemptService quizAttemptService) {
        this.quizAttemptService = quizAttemptService;
    }

    @PostMapping
    public ResponseEntity<QuizAttemptDTO> submitQuizAttempt(@Valid @RequestBody SubmitQuizRequestDTO requestDTO) {
        QuizAttemptDTO attempt = quizAttemptService.submitQuizAttempt(requestDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(attempt);
    }

    @GetMapping("/{attemptId}")
    public ResponseEntity<QuizAttemptDTO> getAttemptById(@PathVariable Long attemptId) {
        QuizAttemptDTO attempt = quizAttemptService.getAttemptById(attemptId);
        return ResponseEntity.ok(attempt);
    }

    @GetMapping("/{attemptId}/results")
    public ResponseEntity<QuizResultDTO> getQuizResults(@PathVariable Long attemptId) {
        QuizResultDTO results = quizAttemptService.getQuizResults(attemptId);
        return ResponseEntity.ok(results);
    }

    @GetMapping("/user")
    public ResponseEntity<List<QuizAttemptDTO>> getUserAttempts(@RequestParam(defaultValue = "1") Long userId) {
        List<QuizAttemptDTO> attempts = quizAttemptService.getUserAttempts(userId);
        return ResponseEntity.ok(attempts);
    }

    @GetMapping("/quiz/{quizId}")
    public ResponseEntity<List<QuizAttemptDTO>> getQuizAttempts(@PathVariable Long quizId) {
        List<QuizAttemptDTO> attempts = quizAttemptService.getQuizAttempts(quizId);
        return ResponseEntity.ok(attempts);
    }

    @GetMapping("/quiz/{quizId}/stats")
    public ResponseEntity<QuizStatsDTO> getQuizStats(@PathVariable Long quizId) {
        long totalAttempts = quizAttemptService.getTotalAttemptsForQuiz(quizId);
        Double averageScore = quizAttemptService.getAverageScoreForQuiz(quizId);
        
        QuizStatsDTO stats = new QuizStatsDTO();
        stats.setQuizId(quizId);
        stats.setTotalAttempts(totalAttempts);
        stats.setAverageScore(averageScore != null ? averageScore : 0.0);
        
        return ResponseEntity.ok(stats);
    }

    // Simple DTO for quiz statistics
    public static class QuizStatsDTO {
        private Long quizId;
        private long totalAttempts;
        private double averageScore;

        // Getters and setters
        public Long getQuizId() {
            return quizId;
        }

        public void setQuizId(Long quizId) {
            this.quizId = quizId;
        }

        public long getTotalAttempts() {
            return totalAttempts;
        }

        public void setTotalAttempts(long totalAttempts) {
            this.totalAttempts = totalAttempts;
        }

        public double getAverageScore() {
            return averageScore;
        }

        public void setAverageScore(double averageScore) {
            this.averageScore = averageScore;
        }
    }
}
