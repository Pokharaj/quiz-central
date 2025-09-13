package com.quizcentral.backend.service;

import com.quizcentral.backend.dto.*;
import com.quizcentral.backend.entity.*;
import com.quizcentral.backend.exception.ResourceNotFoundException;
import com.quizcentral.backend.exception.InvalidOperationException;
import com.quizcentral.backend.repository.QuizAttemptRepository;
import com.quizcentral.backend.repository.QuizRepository;
import com.quizcentral.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@Transactional
public class QuizAttemptService {

    private final QuizAttemptRepository attemptRepository;
    private final QuizRepository quizRepository;
    private final UserRepository userRepository;
    private final DTOMapper dtoMapper;

    @Autowired
    public QuizAttemptService(QuizAttemptRepository attemptRepository,
                              QuizRepository quizRepository,
                              UserRepository userRepository,
                              DTOMapper dtoMapper) {
        this.attemptRepository = attemptRepository;
        this.quizRepository = quizRepository;
        this.userRepository = userRepository;
        this.dtoMapper = dtoMapper;
    }

    public QuizAttemptDTO submitQuizAttempt(SubmitQuizRequestDTO requestDTO) {
        // Validate quiz exists
        Quiz quiz = quizRepository.findById(requestDTO.getQuizId())
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + requestDTO.getQuizId()));

        // Validate user exists (for now, use default user or create one)
        User user = userRepository.findById(requestDTO.getUserId())
                .orElseGet(() -> {
                    // Create default user if it doesn't exist
                    User newUser = new User("mock_user", "mock@example.com");
                    return userRepository.save(newUser);
                });

        // Validate answers
        validateAnswers(requestDTO.getAnswers(), quiz);

        // Calculate score
        int correctAnswers = calculateScore(requestDTO.getAnswers(), quiz);

        // Create quiz attempt
        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz);
        attempt.setUser(user);
        attempt.setAnswers(requestDTO.getAnswers());
        attempt.setScore(correctAnswers);
        attempt.setTimeSpent(requestDTO.getTimeSpent());

        QuizAttempt savedAttempt = attemptRepository.save(attempt);
        return dtoMapper.toQuizAttemptDTO(savedAttempt);
    }

    @Transactional(readOnly = true)
    public QuizResultDTO getQuizResults(Long attemptId) {
        QuizAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz attempt not found with id: " + attemptId));

        Quiz quiz = attempt.getQuiz();
        int correctAnswers = attempt.getScore();
        int totalQuestions = quiz.getQuestions().size();

        return dtoMapper.toQuizResultDTO(quiz, attempt, correctAnswers, totalQuestions);
    }

    @Transactional(readOnly = true)
    public List<QuizAttemptDTO> getUserAttempts(Long userId) {
        // For simplicity, if userId is null or 0, use default user
        if (userId == null || userId == 0) {
            userId = 1L; // Default mock user
        }

        List<QuizAttempt> attempts = attemptRepository.findByUserIdOrderByCompletedAtDesc(userId);
        return dtoMapper.toQuizAttemptDTOs(attempts);
    }

    @Transactional(readOnly = true)
    public List<QuizAttemptDTO> getQuizAttempts(Long quizId) {
        List<QuizAttempt> attempts = attemptRepository.findByQuizIdOrderByScoreDescCompletedAtAsc(quizId);
        return dtoMapper.toQuizAttemptDTOs(attempts);
    }

    @Transactional(readOnly = true)
    public QuizAttemptDTO getAttemptById(Long attemptId) {
        QuizAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz attempt not found with id: " + attemptId));
        return dtoMapper.toQuizAttemptDTO(attempt);
    }

    private void validateAnswers(Map<Long, Integer> answers, Quiz quiz) {
        if (answers == null || answers.isEmpty()) {
            throw new InvalidOperationException("Answers cannot be empty");
        }

        // Validate that all question IDs exist in the quiz
        for (Long questionId : answers.keySet()) {
            boolean questionExists = quiz.getQuestions().stream()
                    .anyMatch(q -> q.getId().equals(questionId));
            
            if (!questionExists) {
                throw new InvalidOperationException("Invalid question ID: " + questionId);
            }
        }

        // Validate answer indices are within valid range
        for (Map.Entry<Long, Integer> entry : answers.entrySet()) {
            Long questionId = entry.getKey();
            Integer answerIndex = entry.getValue();
            
            Question question = quiz.getQuestions().stream()
                    .filter(q -> q.getId().equals(questionId))
                    .findFirst()
                    .orElseThrow(() -> new InvalidOperationException("Question not found: " + questionId));
            
            if (answerIndex < 0 || answerIndex >= question.getOptions().size()) {
                throw new InvalidOperationException(
                    "Invalid answer index " + answerIndex + " for question " + questionId + 
                    ". Valid range is 0 to " + (question.getOptions().size() - 1));
            }
        }
    }

    private int calculateScore(Map<Long, Integer> answers, Quiz quiz) {
        int correctCount = 0;

        for (Question question : quiz.getQuestions()) {
            Integer userAnswer = answers.get(question.getId());
            if (userAnswer != null && userAnswer.equals(question.getCorrectAnswer())) {
                correctCount++;
            }
        }

        return correctCount;
    }

    @Transactional(readOnly = true)
    public long getTotalAttemptsForQuiz(Long quizId) {
        return attemptRepository.countAttemptsByQuizId(quizId);
    }

    @Transactional(readOnly = true)
    public Double getAverageScoreForQuiz(Long quizId) {
        return attemptRepository.getAverageScoreByQuizId(quizId);
    }
}
