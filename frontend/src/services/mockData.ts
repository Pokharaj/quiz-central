import { Quiz, Question } from '../types';

const sampleQuestions: Question[] = [
  {
    id: 1,
    question: 'What is the capital of France?',
    options: ['London', 'Berlin', 'Paris', 'Madrid'],
    correctAnswer: 2,
    explanation: 'Paris is the capital and most populous city of France.'
  },
  {
    id: 2,
    question: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
    correctAnswer: 1,
    explanation: 'Mars is called the Red Planet due to iron oxide (rust) on its surface.'
  },
  {
    id: 3,
    question: 'What is 15 + 27?',
    options: ['40', '42', '44', '46'],
    correctAnswer: 1,
    explanation: '15 + 27 = 42'
  }
];

const scienceQuestions: Question[] = [
  {
    id: 4,
    question: 'What is the chemical symbol for gold?',
    options: ['Go', 'Gd', 'Au', 'Ag'],
    correctAnswer: 2,
    explanation: 'Au comes from the Latin name for gold, "aurum".'
  },
  {
    id: 5,
    question: 'How many bones are there in an adult human body?',
    options: ['196', '206', '216', '226'],
    correctAnswer: 1,
    explanation: 'An adult human body typically has 206 bones.'
  },
  {
    id: 6,
    question: 'What is the speed of light in vacuum?',
    options: ['299,792,458 m/s', '300,000,000 m/s', '186,000 mi/s', 'All of the above'],
    correctAnswer: 0,
    explanation: 'The speed of light in vacuum is exactly 299,792,458 meters per second.'
  }
];

export const mockQuizzes: Quiz[] = [
  {
    id: 1,
    title: 'General Knowledge Quiz',
    description: 'Test your general knowledge with this fun quiz covering various topics.',
    questions: sampleQuestions,
    category: 'General',
    difficulty: 'easy',
    duration: 10,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    title: 'Science & Nature',
    description: 'Explore the wonders of science and nature in this challenging quiz.',
    questions: scienceQuestions,
    category: 'Science',
    difficulty: 'medium',
    duration: 15,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z'
  },
  {
    id: 3,
    title: 'Advanced Mathematics',
    description: 'Put your mathematical skills to the test with complex problems.',
    questions: [
      {
        id: 7,
        question: 'What is the derivative of x²?',
        options: ['x', '2x', 'x²', '2x²'],
        correctAnswer: 1,
        explanation: 'The derivative of x² is 2x using the power rule.'
      },
      {
        id: 8,
        question: 'What is the value of π (pi) to 3 decimal places?',
        options: ['3.141', '3.142', '3.143', '3.144'],
        correctAnswer: 1,
        explanation: 'π ≈ 3.14159, which rounds to 3.142 to 3 decimal places.'
      }
    ],
    category: 'Mathematics',
    difficulty: 'hard',
    duration: 20,
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z'
  }
];
