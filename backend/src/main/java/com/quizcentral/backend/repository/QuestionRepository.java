package com.quizcentral.backend.repository;

import com.quizcentral.backend.entity.Question;
import com.quizcentral.backend.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    
    List<Question> findByQuiz(Quiz quiz);
    
    List<Question> findByQuizId(Long quizId);
    
    long countByQuiz(Quiz quiz);
    
    void deleteByQuizId(Long quizId);
}
