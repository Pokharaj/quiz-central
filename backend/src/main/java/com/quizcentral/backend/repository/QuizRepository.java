package com.quizcentral.backend.repository;

import com.quizcentral.backend.entity.Difficulty;
import com.quizcentral.backend.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {
    
    List<Quiz> findByCategory(String category);
    
    List<Quiz> findByDifficulty(Difficulty difficulty);
    
    List<Quiz> findByCategoryAndDifficulty(String category, Difficulty difficulty);
    
    @Query("SELECT q FROM Quiz q WHERE q.title LIKE %:keyword% OR q.description LIKE %:keyword%")
    List<Quiz> findByTitleOrDescriptionContaining(@Param("keyword") String keyword);
    
    @Query("SELECT DISTINCT q.category FROM Quiz q ORDER BY q.category")
    List<String> findAllCategories();
    
    @Query("SELECT q FROM Quiz q ORDER BY q.createdAt DESC")
    List<Quiz> findAllOrderByCreatedAtDesc();
}
