import axios from 'axios';
import { Quiz, QuizAttempt, QuizResult, SubmitQuizRequest, CreateQuizRequest } from '../types';
import { mockQuizzes } from './mockData';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
const USE_MOCK_DATA = process.env.REACT_APP_USE_MOCK_DATA !== 'false'; // Default to true

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add request interceptor for authentication
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || error.response.data?.error || error.message;
      throw new Error(message);
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('Network error: Unable to connect to server. Please ensure the backend is running.');
    } else {
      // Something else happened
      throw new Error(error.message || 'An unexpected error occurred');
    }
  }
);

// In-memory storage for created quizzes (for demo purposes)
let createdQuizzes: Quiz[] = [];

// Mock data imported at top of file

// Mock service for testing (updated to match API signatures)
const mockService = {
  getQuizzes: async (): Promise<Quiz[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return [...mockQuizzes, ...createdQuizzes];
  },

  getQuizById: async (id: number): Promise<Quiz> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const quiz = mockQuizzes.find(q => q.id === id);
    if (!quiz) {
      throw new Error('Quiz not found');
    }
    return quiz;
  },

  submitQuizAttempt: async (quizId: number, answers: { [questionId: number]: number }, timeSpent: number = 0, session?: any): Promise<QuizAttempt> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const quiz = mockQuizzes.find(q => q.id === quizId);
    if (!quiz) {
      throw new Error('Quiz not found');
    }

    // Calculate score
    let correctAnswers = 0;
    quiz.questions.forEach(question => {
      if (answers[question.id] === question.correctAnswer) {
        correctAnswers++;
      }
    });

    const attempt: QuizAttempt = {
      id: Math.floor(Date.now() / 1000), // Use timestamp as number
      quizId,
      userId: 1,
      answers,
      score: correctAnswers,
      completedAt: new Date().toISOString(),
      timeSpent: timeSpent || Math.floor(Math.random() * 600) + 120
    };

    return attempt;
  },

  getQuizResults: async (attemptId: number): Promise<QuizResult> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const mockQuiz = mockQuizzes[0];
    const mockAnswers = {
      1: 2, // Correct
      2: 1, // Correct  
      3: 0  // Incorrect
    };
    
    const correctAnswers = 2;
    const totalQuestions = mockQuiz.questions.length;
    const percentage = (correctAnswers / totalQuestions) * 100;

    const mockAttempt: QuizAttempt = {
      id: attemptId,
      quizId: mockQuiz.id,
      userId: 1,
      answers: mockAnswers,
      score: correctAnswers,
      completedAt: new Date().toISOString(),
      timeSpent: 480
    };

    const result: QuizResult = {
      quiz: mockQuiz,
      attempt: mockAttempt,
      correctAnswers,
      totalQuestions,
      percentage
    };

    return result;
  },

  getUserAttempts: async (userId: number = 1): Promise<QuizAttempt[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return [];
  },

  createQuiz: async (quizData: CreateQuizRequest): Promise<Quiz> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newQuiz: Quiz = {
      id: Math.floor(Date.now() / 1000),
      ...quizData,
      questions: quizData.questions.map((q, index) => ({
        id: Math.floor(Date.now() / 1000) + index,
        ...q
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    createdQuizzes.push(newQuiz);
    return newQuiz;
  },

  // Additional mock methods to match API service
  searchQuizzes: async (keyword: string): Promise<Quiz[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const allQuizzes = [...mockQuizzes, ...createdQuizzes];
    return allQuizzes.filter(quiz => 
      quiz.title.toLowerCase().includes(keyword.toLowerCase()) ||
      quiz.description.toLowerCase().includes(keyword.toLowerCase()) ||
      quiz.category.toLowerCase().includes(keyword.toLowerCase())
    );
  },

  getQuizzesByCategory: async (category: string): Promise<Quiz[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const allQuizzes = [...mockQuizzes, ...createdQuizzes];
    return allQuizzes.filter(quiz => quiz.category.toLowerCase() === category.toLowerCase());
  },

  getCategories: async (): Promise<string[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const allQuizzes = [...mockQuizzes, ...createdQuizzes];
    const categories = Array.from(new Set(allQuizzes.map(quiz => quiz.category)));
    return categories;
  },

  updateQuiz: async (id: number, quizData: CreateQuizRequest): Promise<Quiz> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const existingIndex = createdQuizzes.findIndex(q => q.id === id);
    if (existingIndex === -1) {
      throw new Error('Quiz not found');
    }
    
    const updatedQuiz: Quiz = {
      ...createdQuizzes[existingIndex],
      ...quizData,
      questions: quizData.questions.map((q, index) => ({
        id: Math.floor(Date.now() / 1000) + index,
        ...q
      })),
      updatedAt: new Date().toISOString()
    };
    
    createdQuizzes[existingIndex] = updatedQuiz;
    return updatedQuiz;
  },

  deleteQuiz: async (id: number): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = createdQuizzes.findIndex(q => q.id === id);
    if (index !== -1) {
      createdQuizzes.splice(index, 1);
    }
  }
};

// Real API service
const apiService = {
  // Get all quizzes
  getQuizzes: async (): Promise<Quiz[]> => {
    const response = await api.get('/quizzes');
    return response.data;
  },

  // Get quiz by ID
  getQuizById: async (id: number): Promise<Quiz> => {
    const response = await api.get(`/quizzes/${id}`);
    return response.data;
  },

  // Submit quiz attempt
  submitQuizAttempt: async (quizId: number, answers: { [questionId: number]: number }, timeSpent: number = 0, session?: any): Promise<QuizAttempt> => {
    const submitRequest: SubmitQuizRequest = {
      quizId,
      answers,
      timeSpent,
      userId: 1 // Default to mock user for now
    };
    const response = await api.post('/quiz-attempts', submitRequest);
    return response.data;
  },

  // Get quiz results
  getQuizResults: async (attemptId: number): Promise<QuizResult> => {
    const response = await api.get(`/quiz-attempts/${attemptId}/results`);
    return response.data;
  },

  // Get user's quiz attempts
  getUserAttempts: async (userId: number = 1): Promise<QuizAttempt[]> => {
    const response = await api.get(`/quiz-attempts/user?userId=${userId}`);
    return response.data;
  },

  // Create new quiz
  createQuiz: async (quizData: CreateQuizRequest): Promise<Quiz> => {
    const response = await api.post('/quizzes', quizData);
    return response.data;
  },

  // Search quizzes
  searchQuizzes: async (keyword: string): Promise<Quiz[]> => {
    const response = await api.get(`/quizzes/search?keyword=${encodeURIComponent(keyword)}`);
    return response.data;
  },

  // Get quizzes by category
  getQuizzesByCategory: async (category: string): Promise<Quiz[]> => {
    const response = await api.get(`/quizzes/category/${encodeURIComponent(category)}`);
    return response.data;
  },

  // Get all categories
  getCategories: async (): Promise<string[]> => {
    const response = await api.get('/quizzes/categories');
    return response.data;
  },

  // Update quiz
  updateQuiz: async (id: number, quizData: CreateQuizRequest): Promise<Quiz> => {
    const response = await api.put(`/quizzes/${id}`, quizData);
    return response.data;
  },

  // Delete quiz
  deleteQuiz: async (id: number): Promise<void> => {
    await api.delete(`/quizzes/${id}`);
  },
};

// Export the appropriate service based on environment
export const quizService = USE_MOCK_DATA ? mockService : apiService;
