import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QuestionBuilder, { QuestionForm } from '../components/QuestionBuilder';
import { quizService } from '../services/quizService';
import { CreateQuizRequest } from '../types';
import './QuizCreator.css';

interface QuizFormData {
  title: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  duration: number;
}

const QuizCreator: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<QuizFormData>({
    title: '',
    description: '',
    category: '',
    difficulty: 'easy',
    duration: 10
  });

  const [questions, setQuestions] = useState<QuestionForm[]>([
    {
      id: '1',
      question: '',
      options: ['', ''],
      correctAnswer: null,
      explanation: ''
    }
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const updateFormData = (field: keyof QuizFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addQuestion = () => {
    const newQuestion: QuestionForm = {
      id: `q_${Date.now()}`,
      question: '',
      options: ['', ''],
      correctAnswer: null,
      explanation: ''
    };
    setQuestions(prev => [...prev, newQuestion]);
  };

  const updateQuestion = (index: number, updated: QuestionForm) => {
    setQuestions(prev => prev.map((q, i) => i === index ? updated : q));
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(prev => prev.filter((_, i) => i !== index));
    }
  };

  const validateForm = (): string[] => {
    const validationErrors: string[] = [];

    // Basic form validation
    if (!formData.title.trim()) {
      validationErrors.push('Quiz title is required');
    }
    if (!formData.description.trim()) {
      validationErrors.push('Quiz description is required');
    }
    if (!formData.category.trim()) {
      validationErrors.push('Category is required');
    }
    if (formData.duration < 1 || formData.duration > 180) {
      validationErrors.push('Duration must be between 1 and 180 minutes');
    }

    // Question validation
    questions.forEach((q, index) => {
      if (!q.question.trim()) {
        validationErrors.push(`Question ${index + 1}: Question text is required`);
      }
      
      const validOptions = q.options.filter(opt => opt.trim());
      if (validOptions.length < 2) {
        validationErrors.push(`Question ${index + 1}: At least 2 options are required`);
      }

      if (q.correctAnswer === null) {
        validationErrors.push(`Question ${index + 1}: Please select the correct answer`);
      }
    });

    return validationErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors([]);
    setIsSubmitting(true);

    try {
      // Convert QuestionForm to CreateQuizRequest format
      const quizQuestions = questions.map(q => ({
        question: q.question.trim(),
        options: q.options.filter(opt => opt.trim()),
        correctAnswer: q.correctAnswer!,
        explanation: q.explanation?.trim() || undefined
      }));

      const newQuiz: CreateQuizRequest = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category.trim(),
        difficulty: formData.difficulty,
        duration: formData.duration,
        questions: quizQuestions
      };

      const createdQuiz = await quizService.createQuiz(newQuiz);
      
      // Navigate to the quiz list with a success message
      navigate('/quizzes', { 
        state: { 
          message: `Quiz "${createdQuiz.title}" created successfully!`,
          type: 'success'
        }
      });

    } catch (error: any) {
      setErrors([error.message || 'Failed to create quiz. Please try again.']);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="qc-container">
      <div className="qc-header">
        <h1>Create New Quiz</h1>
        <p>Build a comprehensive quiz for candidate assessment</p>
      </div>

      <form onSubmit={handleSubmit} className="qc-form">
        {/* Quiz Details Section */}
        <div className="qc-section">
          <h2>Quiz Details</h2>
          
          <div className="qc-row">
            <div className="qc-field">
              <label>Quiz Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => updateFormData('title', e.target.value)}
                placeholder="Enter quiz title"
                required
              />
            </div>
            
            <div className="qc-field">
              <label>Category *</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => updateFormData('category', e.target.value)}
                placeholder="e.g., JavaScript, React, General Knowledge"
                required
              />
            </div>
          </div>

          <div className="qc-field">
            <label>Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => updateFormData('description', e.target.value)}
              placeholder="Describe what this quiz covers and its purpose"
              rows={3}
              required
            />
          </div>

          <div className="qc-row">
            <div className="qc-field">
              <label>Difficulty *</label>
              <select
                value={formData.difficulty}
                onChange={(e) => updateFormData('difficulty', e.target.value as 'easy' | 'medium' | 'hard')}
                required
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            
            <div className="qc-field">
              <label>Duration (minutes) *</label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => updateFormData('duration', parseInt(e.target.value) || 0)}
                min="1"
                max="180"
                required
              />
            </div>
          </div>
        </div>

        {/* Questions Section */}
        <div className="qc-section">
          <div className="qc-section-header">
            <h2>Questions ({questions.length})</h2>
            <button type="button" className="qc-add-question" onClick={addQuestion}>
              + Add Question
            </button>
          </div>

          <div className="qc-questions">
            {questions.map((question, index) => (
              <QuestionBuilder
                key={question.id}
                question={question}
                index={index}
                onChange={(updated) => updateQuestion(index, updated)}
                onRemove={() => removeQuestion(index)}
              />
            ))}
          </div>
        </div>

        {/* Error Display */}
        {errors.length > 0 && (
          <div className="qc-errors">
            <h3>Please fix the following errors:</h3>
            <ul>
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Submit Section */}
        <div className="qc-submit">
          <button
            type="button"
            className="qc-btn qc-btn-secondary"
            onClick={() => navigate('/quizzes')}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="qc-btn qc-btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating Quiz...' : 'Create Quiz'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default QuizCreator;
