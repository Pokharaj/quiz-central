import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { quizService } from '../services/quizService';
import { QuizResult } from '../types';
import './Results.css';

const Results: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      if (!attemptId) return;
      try {
        const attemptIdNum = parseInt(attemptId, 10);
        if (isNaN(attemptIdNum)) {
          setError('Invalid attempt ID');
          return;
        }
        const data = await quizService.getQuizResults(attemptIdNum);
        setResult(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load results');
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [attemptId]);

  if (loading) return <div className="results-container"><p>Loading results...</p></div>;
  if (error) return <div className="results-container error"><p>{error}</p></div>;
  if (!result) return <div className="results-container"><p>Results not found</p></div>;

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'excellent';
    if (percentage >= 60) return 'good';
    if (percentage >= 40) return 'fair';
    return 'poor';
  };

  const getPerformanceMessage = (percentage: number) => {
    if (percentage >= 90) return 'Outstanding! 🌟';
    if (percentage >= 80) return 'Excellent work! 🎉';
    if (percentage >= 70) return 'Great job! 👏';
    if (percentage >= 60) return 'Good effort! 👍';
    if (percentage >= 50) return 'Not bad, keep practicing! 📚';
    return 'Keep studying and try again! 💪';
  };

  return (
    <div className="results-container">
      <div className="results-card">
        <div className="results-header">
          <h1>Quiz Results</h1>
          <h2>{result.quiz.title}</h2>
        </div>

        <div className="score-section">
          <div className={`score-circle ${getScoreColor(result.percentage)}`}>
            <div className="score-number">{result.percentage.toFixed(1)}%</div>
            <div className="score-label">Score</div>
          </div>
          
          <div className="performance-message">
            {getPerformanceMessage(result.percentage)}
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat">
            <div className="stat-number">{result.correctAnswers}</div>
            <div className="stat-label">Correct</div>
          </div>
          <div className="stat">
            <div className="stat-number">{result.totalQuestions - result.correctAnswers}</div>
            <div className="stat-label">Incorrect</div>
          </div>
          <div className="stat">
            <div className="stat-number">{result.totalQuestions}</div>
            <div className="stat-label">Total</div>
          </div>
          <div className="stat">
            <div className="stat-number">{Math.floor(result.attempt.timeSpent / 60)}m</div>
            <div className="stat-label">Time</div>
          </div>
        </div>

        <div className="review-section">
          <h3>Review Answers</h3>
          <div className="questions-review">
            {result.quiz.questions.map((question, index) => {
              const userAnswer = result.attempt.answers[question.id];
              const isCorrect = userAnswer === question.correctAnswer;
              
              return (
                <div key={question.id} className={`question-review ${isCorrect ? 'correct' : 'incorrect'}`}>
                  <div className="question-header">
                    <span className="question-number">Question {index + 1}</span>
                    <span className={`result-badge ${isCorrect ? 'correct' : 'incorrect'}`}>
                      {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                    </span>
                  </div>
                  
                  <h4>{question.question}</h4>
                  
                  <div className="answer-options">
                    {question.options.map((option, optionIndex) => {
                      const isUserAnswer = userAnswer === optionIndex;
                      const isCorrectAnswer = optionIndex === question.correctAnswer;
                      
                      let className = 'answer-option';
                      if (isCorrectAnswer) className += ' correct-answer';
                      if (isUserAnswer && !isCorrectAnswer) className += ' user-wrong';
                      if (isUserAnswer && isCorrectAnswer) className += ' user-correct';
                      
                      return (
                        <div key={optionIndex} className={className}>
                          <span className="option-letter">{String.fromCharCode(65 + optionIndex)}.</span>
                          <span className="option-text">{option}</span>
                          {isCorrectAnswer && <span className="correct-indicator">✓</span>}
                          {isUserAnswer && !isCorrectAnswer && <span className="wrong-indicator">✗</span>}
                        </div>
                      );
                    })}
                  </div>
                  
                  {question.explanation && (
                    <div className="explanation">
                      <strong>Explanation:</strong> {question.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="actions">
          <Link to="/quizzes" className="btn btn-primary">
            Take Another Quiz
          </Link>
          <Link to="/" className="btn btn-secondary">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Results;
