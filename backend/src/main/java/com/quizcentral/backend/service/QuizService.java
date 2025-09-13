package com.quizcentral.backend.service;

import com.quizcentral.backend.dto.DTOMapper;
import com.quizcentral.backend.dto.QuizDTO;
import com.quizcentral.backend.entity.Quiz;
import com.quizcentral.backend.exception.ResourceNotFoundException;
import com.quizcentral.backend.repository.QuizRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class QuizService {

    private final QuizRepository quizRepository;
    private final DTOMapper dtoMapper;

    @Autowired
    public QuizService(QuizRepository quizRepository, DTOMapper dtoMapper) {
        this.quizRepository = quizRepository;
        this.dtoMapper = dtoMapper;
    }

    @Transactional(readOnly = true)
    public List<QuizDTO> getAllQuizzes() {
        List<Quiz> quizzes = quizRepository.findAllOrderByCreatedAtDesc();
        return dtoMapper.toQuizDTOs(quizzes);
    }

    @Transactional(readOnly = true)
    public QuizDTO getQuizById(Long id) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + id));
        return dtoMapper.toQuizDTO(quiz);
    }

    public QuizDTO createQuiz(QuizDTO quizDTO) {
        // Convert DTO to Entity
        Quiz quiz = dtoMapper.toQuizEntity(quizDTO);
        
        // Ensure questions are properly linked to the quiz
        quiz.getQuestions().forEach(question -> question.setQuiz(quiz));
        
        // Save the quiz
        Quiz savedQuiz = quizRepository.save(quiz);
        
        return dtoMapper.toQuizDTO(savedQuiz);
    }

    public QuizDTO updateQuiz(Long id, QuizDTO quizDTO) {
        Quiz existingQuiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + id));

        // Update basic fields
        existingQuiz.setTitle(quizDTO.getTitle());
        existingQuiz.setDescription(quizDTO.getDescription());
        existingQuiz.setCategory(quizDTO.getCategory());
        existingQuiz.setDifficulty(com.quizcentral.backend.entity.Difficulty.fromValue(quizDTO.getDifficulty()));
        existingQuiz.setDuration(quizDTO.getDuration());

        // Update questions - clear existing and add new ones
        existingQuiz.getQuestions().clear();
        if (quizDTO.getQuestions() != null) {
            quizDTO.getQuestions().forEach(questionDTO -> {
                var question = dtoMapper.toQuestionEntity(questionDTO, existingQuiz);
                existingQuiz.addQuestion(question);
            });
        }

        Quiz updatedQuiz = quizRepository.save(existingQuiz);
        return dtoMapper.toQuizDTO(updatedQuiz);
    }

    public void deleteQuiz(Long id) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + id));
        quizRepository.delete(quiz);
    }

    @Transactional(readOnly = true)
    public List<QuizDTO> getQuizzesByCategory(String category) {
        List<Quiz> quizzes = quizRepository.findByCategory(category);
        return dtoMapper.toQuizDTOs(quizzes);
    }

    @Transactional(readOnly = true)
    public List<QuizDTO> searchQuizzes(String keyword) {
        List<Quiz> quizzes = quizRepository.findByTitleOrDescriptionContaining(keyword);
        return dtoMapper.toQuizDTOs(quizzes);
    }

    @Transactional(readOnly = true)
    public List<String> getAllCategories() {
        return quizRepository.findAllCategories();
    }

    @Transactional(readOnly = true)
    public boolean existsById(Long id) {
        return quizRepository.existsById(id);
    }
}
