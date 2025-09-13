# Quiz Central Backend API Testing

This document provides comprehensive information about testing the Quiz Central Backend API endpoints.

## Prerequisites

1. **Spring Boot Application Running**: Make sure the backend is running on `http://localhost:3001`
   ```bash
   ./mvnw spring-boot:run
   ```

2. **Required Tools**:
   - `curl` (should be available on macOS by default)
   - `jq` (optional, for better JSON parsing)
     ```bash
     brew install jq
     ```

## Test Scripts

### 1. Comprehensive Test Script (`test-api.sh`)

This is a full-featured test script that tests all API endpoints with detailed output and error handling.

**Usage:**
```bash
./test-api.sh
```

**Features:**
- Tests all 15+ API endpoints
- Color-coded output
- Error handling and validation
- Creates, updates, and deletes test data
- Provides detailed results and statistics

**Tests Covered:**
- ✅ Get all quizzes
- ✅ Get quiz by ID
- ✅ Get quiz categories
- ✅ Search quizzes
- ✅ Get quizzes by category
- ✅ Create new quiz
- ✅ Submit quiz attempt
- ✅ Get quiz results
- ✅ Get user attempts
- ✅ Get quiz attempts
- ✅ Get quiz statistics
- ✅ Update quiz
- ✅ Delete quiz
- ✅ Error handling (404, validation errors)

### 2. Simple Test Script (`test-simple.sh`)

A lightweight script for quick API testing.

**Usage:**
```bash
./test-simple.sh
```

**Features:**
- Quick 5 basic tests
- Minimal output
- Good for CI/CD or quick validation

## Manual API Testing

### Quiz Endpoints

#### Get All Quizzes
```bash
curl -X GET "http://localhost:3001/api/quizzes"
```

#### Get Quiz by ID
```bash
curl -X GET "http://localhost:3001/api/quizzes/1"
```

#### Create New Quiz
```bash
curl -X POST "http://localhost:3001/api/quizzes" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Test Quiz",
    "description": "A sample quiz for testing",
    "category": "Testing",
    "difficulty": "easy",
    "duration": 10,
    "questions": [
      {
        "question": "What is 2 + 2?",
        "options": ["3", "4", "5", "6"],
        "correctAnswer": 1,
        "explanation": "Basic arithmetic"
      }
    ]
  }'
```

#### Update Quiz
```bash
curl -X PUT "http://localhost:3001/api/quizzes/1" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Quiz Title",
    "description": "Updated description",
    "category": "Updated Category",
    "difficulty": "medium",
    "duration": 15,
    "questions": [
      {
        "question": "Updated question?",
        "options": ["A", "B", "C", "D"],
        "correctAnswer": 0,
        "explanation": "Updated explanation"
      }
    ]
  }'
```

#### Delete Quiz
```bash
curl -X DELETE "http://localhost:3001/api/quizzes/1"
```

#### Get Quiz Categories
```bash
curl -X GET "http://localhost:3001/api/quizzes/categories"
```

#### Search Quizzes
```bash
curl -X GET "http://localhost:3001/api/quizzes/search?keyword=JavaScript"
```

#### Get Quizzes by Category
```bash
curl -X GET "http://localhost:3001/api/quizzes/category/JavaScript"
```

### Quiz Attempt Endpoints

#### Submit Quiz Attempt
```bash
curl -X POST "http://localhost:3001/api/quiz-attempts" \
  -H "Content-Type: application/json" \
  -d '{
    "quizId": 1,
    "answers": {
      "1": 0,
      "2": 1,
      "3": 2
    },
    "timeSpent": 300,
    "userId": 1
  }'
```

#### Get Quiz Results
```bash
curl -X GET "http://localhost:3001/api/quiz-attempts/1/results"
```

#### Get User Attempts
```bash
curl -X GET "http://localhost:3001/api/quiz-attempts/user?userId=1"
```

#### Get Quiz Attempts
```bash
curl -X GET "http://localhost:3001/api/quiz-attempts/quiz/1"
```

#### Get Quiz Statistics
```bash
curl -X GET "http://localhost:3001/api/quiz-attempts/quiz/1/stats"
```

## API Response Examples

### Quiz Object
```json
{
  "id": 1,
  "title": "JavaScript Fundamentals",
  "description": "Test your knowledge of JavaScript basics",
  "category": "JavaScript",
  "difficulty": "medium",
  "duration": 15,
  "createdAt": "2025-09-11T15:30:00",
  "updatedAt": "2025-09-11T15:30:00",
  "questions": [
    {
      "id": 1,
      "question": "What is the correct way to declare a variable?",
      "options": ["var x;", "variable x;", "v x;", "declare x;"],
      "correctAnswer": 0,
      "explanation": "The 'var' keyword declares a variable"
    }
  ]
}
```

### Quiz Attempt Object
```json
{
  "id": 1,
  "quizId": 1,
  "userId": 1,
  "answers": {
    "1": 0,
    "2": 1,
    "3": 2
  },
  "score": 2,
  "completedAt": "2025-09-11T15:45:00",
  "timeSpent": 300
}
```

### Quiz Results Object
```json
{
  "quiz": { /* Quiz object */ },
  "attempt": { /* QuizAttempt object */ },
  "correctAnswers": 2,
  "totalQuestions": 3,
  "percentage": 66.67
}
```

## Error Handling

The API returns structured error responses:

### 404 Not Found
```json
{
  "timestamp": "2025-09-11T15:30:00",
  "status": 404,
  "error": "Not Found",
  "message": "Quiz not found with id: 999",
  "path": "/api/quizzes/999"
}
```

### 400 Validation Error
```json
{
  "timestamp": "2025-09-11T15:30:00",
  "status": 400,
  "error": "Validation Failed",
  "message": "Invalid input provided",
  "path": "/api/quizzes",
  "validationErrors": {
    "title": "Quiz title is required",
    "duration": "Duration must be at least 1 minute"
  }
}
```

## CORS Configuration

The API is configured to accept requests from:
- `http://localhost:3000` (React frontend)
- `http://127.0.0.1:3000`

## Database Console

You can inspect the H2 database using the console:
- URL: http://localhost:3001/h2-console
- JDBC URL: `jdbc:h2:mem:quizdb`
- Username: `sa`
- Password: (empty)

## Troubleshooting

### Common Issues

1. **Server not responding**
   - Check if the Spring Boot app is running: `./mvnw spring-boot:run`
   - Verify port 3001 is not in use: `lsof -i :3001`

2. **CORS errors in browser**
   - The API includes CORS configuration for localhost:3000
   - Use curl or Postman for API testing outside the browser

3. **jq command not found**
   - Install jq for better JSON parsing: `brew install jq`
   - The scripts will still work without jq, just with less formatted output

4. **Permission denied**
   - Make scripts executable: `chmod +x test-api.sh test-simple.sh`

### Sample Data

The application initializes with sample data:
- 4 sample quizzes (JavaScript, React, General Knowledge)
- 1 demo user (username: mock_user)
- Quiz IDs: 1, 2, 3, 4
- User ID: 1

## Integration with Frontend

The React frontend expects the API to run on `http://localhost:3001/api`. The current configuration supports:
- Getting all quizzes for the quiz list page
- Creating new quizzes from the quiz creator
- Submitting quiz attempts
- Viewing results

Make sure both frontend (port 3000) and backend (port 3001) are running for full integration testing.
