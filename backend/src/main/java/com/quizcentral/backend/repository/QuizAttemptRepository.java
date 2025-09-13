package com.quizcentral.backend.repository;

import com.quizcentral.backend.entity.Quiz;
import com.quizcentral.backend.entity.QuizAttempt;
import com.quizcentral.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    
    List<QuizAttempt> findByUser(User user);
    
    List<QuizAttempt> findByUserId(Long userId);
    
    List<QuizAttempt> findByQuiz(Quiz quiz);
    
    List<QuizAttempt> findByQuizId(Long quizId);
    
    List<QuizAttempt> findByUserAndQuiz(User user, Quiz quiz);
    
    List<QuizAttempt> findByUserIdAndQuizId(Long userId, Long quizId);
    
    @Query("SELECT qa FROM QuizAttempt qa WHERE qa.user.id = :userId ORDER BY qa.completedAt DESC")
    List<QuizAttempt> findByUserIdOrderByCompletedAtDesc(@Param("userId") Long userId);
    
    @Query("SELECT qa FROM QuizAttempt qa WHERE qa.quiz.id = :quizId ORDER BY qa.score DESC, qa.completedAt ASC")
    List<QuizAttempt> findByQuizIdOrderByScoreDescCompletedAtAsc(@Param("quizId") Long quizId);
    
    @Query("SELECT COUNT(qa) FROM QuizAttempt qa WHERE qa.quiz.id = :quizId")
    long countAttemptsByQuizId(@Param("quizId") Long quizId);
    
    @Query("SELECT AVG(qa.score) FROM QuizAttempt qa WHERE qa.quiz.id = :quizId")
    Double getAverageScoreByQuizId(@Param("quizId") Long quizId);
}
