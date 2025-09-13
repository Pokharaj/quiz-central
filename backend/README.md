# Quiz Central Backend

A comprehensive Spring Boot REST API backend for the Quiz Central application.

## 🚀 Quick Start

1. **Start the application:**
   ```bash
   ./mvnw spring-boot:run
   ```

2. **Test the API:**
   ```bash
   ./test-simple.sh
   ```

3. **Access H2 Database Console:**
   - URL: http://localhost:3001/h2-console
   - JDBC URL: `jdbc:h2:mem:quizdb`
   - Username: `sa`
   - Password: (empty)

## 📁 Project Structure

```
backend/
├── src/main/java/com/quizcentral/backend/
│   ├── QuizCentralBackendApplication.java  # Main application class
│   ├── config/
│   │   ├── DataInitializer.java            # Sample data initialization
│   │   └── WebConfig.java                  # CORS configuration
│   ├── controller/
│   │   ├── QuizController.java             # Quiz REST endpoints
│   │   └── QuizAttemptController.java      # Quiz attempt REST endpoints
│   ├── dto/
│   │   ├── DTOMapper.java                  # Entity-DTO mapping
│   │   ├── QuizDTO.java                    # Quiz data transfer object
│   │   ├── QuestionDTO.java                # Question data transfer object
│   │   ├── QuizAttemptDTO.java             # Quiz attempt data transfer object
│   │   ├── QuizResultDTO.java              # Quiz result data transfer object
│   │   ├── UserDTO.java                    # User data transfer object
│   │   └── SubmitQuizRequestDTO.java       # Quiz submission request
│   ├── entity/
│   │   ├── Difficulty.java                 # Difficulty enum
│   │   ├── User.java                       # User entity
│   │   ├── Quiz.java                       # Quiz entity
│   │   ├── Question.java                   # Question entity
│   │   └── QuizAttempt.java                # Quiz attempt entity
│   ├── exception/
│   │   ├── GlobalExceptionHandler.java     # Global error handling
│   │   ├── ResourceNotFoundException.java  # 404 exception
│   │   └── InvalidOperationException.java  # Business logic exception
│   ├── repository/
│   │   ├── UserRepository.java             # User data access
│   │   ├── QuizRepository.java             # Quiz data access
│   │   ├── QuestionRepository.java         # Question data access
│   │   └── QuizAttemptRepository.java      # Quiz attempt data access
│   └── service/
│       ├── QuizService.java                # Quiz business logic
│       └── QuizAttemptService.java         # Quiz attempt business logic
├── src/main/resources/
│   ├── application.properties              # Main configuration
│   └── application-dev.yml                 # Development profile
├── test-api.sh                            # Comprehensive API test script
├── test-simple.sh                         # Simple API test script
├── API-TESTING.md                         # API testing documentation
└── README.md                              # This file
```

## 🛠 Technology Stack

- **Java 21** - Programming language
- **Spring Boot 3.4.0** - Application framework
- **Spring Data JPA** - Data access layer
- **Hibernate** - ORM framework
- **H2 Database** - In-memory database
- **Maven** - Dependency management
- **Jackson** - JSON serialization

## 📊 Database Schema

### Entities

1. **Quiz**
   - id, title, description, category, difficulty, duration
   - One-to-many relationship with Questions

2. **Question** 
   - id, questionText, optionsJson, correctAnswer, explanation
   - Many-to-one relationship with Quiz

3. **User**
   - id, username, email, createdAt
   - One-to-many relationship with QuizAttempts

4. **QuizAttempt**
   - id, answersJson, score, completedAt, timeSpent
   - Many-to-one relationships with Quiz and User

## 🔌 API Endpoints

### Quiz Management
- `GET /api/quizzes` - Get all quizzes
- `GET /api/quizzes/{id}` - Get quiz by ID
- `POST /api/quizzes` - Create new quiz
- `PUT /api/quizzes/{id}` - Update quiz
- `DELETE /api/quizzes/{id}` - Delete quiz
- `GET /api/quizzes/categories` - Get all categories
- `GET /api/quizzes/search?keyword={keyword}` - Search quizzes
- `GET /api/quizzes/category/{category}` - Get quizzes by category

### Quiz Attempts
- `POST /api/quiz-attempts` - Submit quiz attempt
- `GET /api/quiz-attempts/{id}` - Get attempt by ID
- `GET /api/quiz-attempts/{id}/results` - Get quiz results
- `GET /api/quiz-attempts/user?userId={id}` - Get user attempts
- `GET /api/quiz-attempts/quiz/{id}` - Get quiz attempts
- `GET /api/quiz-attempts/quiz/{id}/stats` - Get quiz statistics

## 🧪 Testing

### Automated Testing
```bash
# Comprehensive test suite
./test-api.sh

# Quick validation
./test-simple.sh
```

### Manual Testing
See [API-TESTING.md](API-TESTING.md) for detailed manual testing instructions.

## 🎯 Sample Data

The application initializes with:
- **4 sample quizzes** covering JavaScript, React, and general programming
- **1 demo user** (mock_user)
- **10+ sample questions** with explanations

## 🔧 Configuration

### Profiles
- **default**: Uses H2 in-memory database
- **dev**: Additional debug logging and settings

### Key Settings
- Server runs on port **3001**
- CORS enabled for frontend (localhost:3000)
- H2 console available at `/h2-console`
- Auto DDL creation/drop for development

## 🚦 CORS Configuration

Configured to accept requests from:
- `http://localhost:3000` (React frontend)
- `http://127.0.0.1:3000`

## 🔍 Monitoring & Debugging

### H2 Console
- URL: http://localhost:3001/h2-console
- Inspect database tables and data in real-time

### Logging
- SQL queries are logged in DEBUG mode
- Hibernate SQL formatting enabled
- Request/response logging available

## 🤝 Integration with Frontend

This backend is designed to work with the React frontend:
- Frontend runs on `http://localhost:3000`
- Backend runs on `http://localhost:3001`
- CORS properly configured for cross-origin requests

### Frontend Integration Points
1. **Quiz List Page** → `GET /api/quizzes`
2. **Quiz Creator** → `POST /api/quizzes`  
3. **Quiz Taking** → `GET /api/quizzes/{id}` + `POST /api/quiz-attempts`
4. **Results Display** → `GET /api/quiz-attempts/{id}/results`

## 📝 Development Notes

### Key Features Implemented
✅ Complete CRUD operations for quizzes
✅ Quiz attempt submission and scoring
✅ User management (basic)
✅ Result calculation and statistics
✅ Comprehensive error handling
✅ Input validation
✅ JSON serialization for complex fields
✅ Sample data initialization
✅ CORS configuration
✅ Comprehensive test coverage

### Architecture Patterns
- **Repository Pattern** - Data access abstraction
- **DTO Pattern** - API data transfer objects
- **Service Layer** - Business logic separation
- **Exception Handling** - Global error management

## 🐛 Troubleshooting

Common issues and solutions are documented in [API-TESTING.md](API-TESTING.md#troubleshooting).

## 🚀 Next Steps

Potential enhancements:
- User authentication and authorization
- Database persistence (PostgreSQL/MySQL)
- Quiz categories management
- Advanced analytics and reporting
- File upload for bulk quiz creation
- Real-time quiz sessions
- Caching with Redis
