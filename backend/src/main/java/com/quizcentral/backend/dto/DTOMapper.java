package com.quizcentral.backend.dto;

import com.quizcentral.backend.entity.*;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class DTOMapper {

    // Quiz Entity to DTO
    public QuizDTO toQuizDTO(Quiz quiz) {
        if (quiz == null) return null;
        
        QuizDTO dto = new QuizDTO();
        dto.setId(quiz.getId());
        dto.setTitle(quiz.getTitle());
        dto.setDescription(quiz.getDescription());
        dto.setCategory(quiz.getCategory());
        dto.setDifficulty(quiz.getDifficulty().getValue());
        dto.setDuration(quiz.getDuration());
        dto.setCreatedAt(quiz.getCreatedAt());
        dto.setUpdatedAt(quiz.getUpdatedAt());
        
        // Convert questions
        List<QuestionDTO> questionDTOs = quiz.getQuestions().stream()
                .map(this::toQuestionDTO)
                .collect(Collectors.toList());
        dto.setQuestions(questionDTOs);
        
        return dto;
    }

    // Quiz DTO to Entity
    public Quiz toQuizEntity(QuizDTO dto) {
        if (dto == null) return null;
        
        Quiz quiz = new Quiz();
        quiz.setId(dto.getId());
        quiz.setTitle(dto.getTitle());
        quiz.setDescription(dto.getDescription());
        quiz.setCategory(dto.getCategory());
        quiz.setDifficulty(Difficulty.fromValue(dto.getDifficulty()));
        quiz.setDuration(dto.getDuration());
        
        // Convert questions
        if (dto.getQuestions() != null) {
            List<Question> questions = dto.getQuestions().stream()
                    .map(questionDto -> toQuestionEntity(questionDto, quiz))
                    .collect(Collectors.toList());
            quiz.setQuestions(questions);
        }
        
        return quiz;
    }

    // Question Entity to DTO
    public QuestionDTO toQuestionDTO(Question question) {
        if (question == null) return null;
        
        QuestionDTO dto = new QuestionDTO();
        dto.setId(question.getId());
        dto.setQuestion(question.getQuestionText());
        dto.setOptions(question.getOptions());
        dto.setCorrectAnswer(question.getCorrectAnswer());
        dto.setExplanation(question.getExplanation());
        
        return dto;
    }

    // Question DTO to Entity
    public Question toQuestionEntity(QuestionDTO dto, Quiz quiz) {
        if (dto == null) return null;
        
        Question question = new Question();
        question.setId(dto.getId());
        question.setQuestionText(dto.getQuestion());
        question.setOptions(dto.getOptions());
        question.setCorrectAnswer(dto.getCorrectAnswer());
        question.setExplanation(dto.getExplanation());
        question.setQuiz(quiz);
        
        return question;
    }

    // QuizAttempt Entity to DTO
    public QuizAttemptDTO toQuizAttemptDTO(QuizAttempt attempt) {
        if (attempt == null) return null;
        
        QuizAttemptDTO dto = new QuizAttemptDTO();
        dto.setId(attempt.getId());
        dto.setQuizId(attempt.getQuiz().getId());
        dto.setUserId(attempt.getUser().getId());
        dto.setAnswers(attempt.getAnswers());
        dto.setScore(attempt.getScore());
        dto.setCompletedAt(attempt.getCompletedAt());
        dto.setTimeSpent(attempt.getTimeSpent());
        
        return dto;
    }

    // QuizAttempt DTO to Entity
    public QuizAttempt toQuizAttemptEntity(QuizAttemptDTO dto, Quiz quiz, User user) {
        if (dto == null) return null;
        
        QuizAttempt attempt = new QuizAttempt();
        attempt.setId(dto.getId());
        attempt.setQuiz(quiz);
        attempt.setUser(user);
        attempt.setAnswers(dto.getAnswers());
        attempt.setScore(dto.getScore());
        attempt.setTimeSpent(dto.getTimeSpent());
        
        return attempt;
    }

    // User Entity to DTO
    public UserDTO toUserDTO(User user) {
        if (user == null) return null;
        
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setCreatedAt(user.getCreatedAt());
        
        return dto;
    }

    // User DTO to Entity
    public User toUserEntity(UserDTO dto) {
        if (dto == null) return null;
        
        User user = new User();
        user.setId(dto.getId());
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        
        return user;
    }

    // QuizResult creation
    public QuizResultDTO toQuizResultDTO(Quiz quiz, QuizAttempt attempt, Integer correctAnswers, Integer totalQuestions) {
        QuizResultDTO dto = new QuizResultDTO();
        dto.setQuiz(toQuizDTO(quiz));
        dto.setAttempt(toQuizAttemptDTO(attempt));
        dto.setCorrectAnswers(correctAnswers);
        dto.setTotalQuestions(totalQuestions);
        dto.setPercentage(totalQuestions > 0 ? (correctAnswers * 100.0) / totalQuestions : 0.0);
        
        return dto;
    }

    // List conversions
    public List<QuizDTO> toQuizDTOs(List<Quiz> quizzes) {
        return quizzes.stream()
                .map(this::toQuizDTO)
                .collect(Collectors.toList());
    }

    public List<QuizAttemptDTO> toQuizAttemptDTOs(List<QuizAttempt> attempts) {
        return attempts.stream()
                .map(this::toQuizAttemptDTO)
                .collect(Collectors.toList());
    }
}
