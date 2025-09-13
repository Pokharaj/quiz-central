# Quiz Central

A comprehensive full-stack quiz platform built with Spring Boot (backend) and React TypeScript (frontend).

## 🏗️ Architecture

```
quiz-central/
├── backend/          # Spring Boot API (Java 21)
├── frontend/         # React TypeScript SPA
├── db/               # Database files
└── README.md         # This file
```

## 🚀 Quick Start

### 1. Start the Backend
```bash
cd backend
./mvnw spring-boot:run
```
Backend runs at: `http://localhost:3001`

### 2. Start the Frontend
```bash
cd frontend
npm install
npm start
```
Frontend runs at: `http://localhost:3000`

### 3. Access the Application
Open your browser to `http://localhost:3000` to use the quiz application.

## 🛠 Tech Stack

### Backend
- **Java 21** - Programming language
- **Spring Boot 3.4.0** - Application framework
- **Spring Data JPA** - Data access layer
- **H2 Database** - In-memory database
- **Maven** - Dependency management

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **React Router** - Navigation
- **Axios** - HTTP client
- **CSS3** - Styling

## 📊 Features

### Quiz Management
- ✅ Create, read, update, delete quizzes
- ✅ Multiple choice questions with explanations
- ✅ Category-based organization
- ✅ Difficulty levels (easy, medium, hard)
- ✅ Timed quizzes

### Quiz Taking Experience
- ✅ Interactive question navigation
- ✅ Real-time timer countdown
- ✅ Auto-save answers
- ✅ Progress tracking
- ✅ Auto-submit on timeout

### Results & Analytics
- ✅ Instant scoring and feedback
- ✅ Detailed answer explanations
- ✅ Performance statistics
- ✅ Question-by-question review
- ✅ User attempt history

### Additional Features
- ✅ Search and filter quizzes
- ✅ Responsive web design
- ✅ Error handling and validation
- ✅ Mock data mode for development

## 🔌 API Integration

### Data Flow
1. Frontend loads quiz list from REST API
2. User selects quiz → Frontend fetches quiz details
3. User takes quiz → Answers stored locally until submission
4. Quiz submitted → Backend calculates score and stores attempt
5. Results displayed → Frontend fetches detailed results from API

### Key Endpoints
- `GET /api/quizzes` - List all quizzes
- `GET /api/quizzes/{id}` - Get quiz details
- `POST /api/quizzes` - Create new quiz
- `POST /api/quiz-attempts` - Submit quiz attempt
- `GET /api/quiz-attempts/{id}/results` - Get quiz results

### Data Models
All entities use numeric IDs for consistency:
- **Quiz**: Contains questions, metadata, and settings
- **Question**: Multiple choice with correct answer and explanation
- **QuizAttempt**: User submission with answers and timing
- **User**: Basic user information (mock user for demo)

## 🧪 Development & Testing

### Backend Testing
```bash
cd backend
./test-api.sh          # Comprehensive API test
./test-simple.sh       # Basic functionality test
./mvnw test            # Unit tests
```

### Frontend Development
```bash
cd frontend
npm start              # Development mode
npm test               # Run tests  
npm run build          # Production build
```

### Mock Mode
For frontend development without backend:
```bash
# In frontend/.env
REACT_APP_USE_MOCK_DATA=true
```

## 🗄️ Database

### H2 In-Memory Database
- **Console**: http://localhost:3001/h2-console
- **JDBC URL**: `jdbc:h2:mem:quizdb`
- **Username**: `sa`
- **Password**: (empty)

### Sample Data
The application initializes with:
- 4 sample quizzes (JavaScript, React, General Knowledge, Programming)
- 1 demo user
- 10+ sample questions with explanations

## 🔧 Configuration

### Backend Configuration
- **Port**: 3001
- **Database**: H2 in-memory
- **CORS**: Enabled for localhost:3000
- **Profile**: Default (dev profile available)

### Frontend Configuration
```env
# frontend/.env
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_USE_MOCK_DATA=false
```

## 🚦 Troubleshooting

### Common Issues

1. **Port Conflicts**
   ```bash
   lsof -i :3001  # Check backend port
   lsof -i :3000  # Check frontend port
   ```

2. **CORS Errors**
   - Backend CORS is configured for localhost:3000
   - Ensure both servers are running
   - Check browser console for detailed errors

3. **API Connection**
   - Verify backend is running: `curl http://localhost:3001/api/quizzes`
   - Check frontend .env configuration
   - Look for network errors in browser dev tools

4. **Database Issues**
   - H2 console: http://localhost:3001/h2-console
   - Database recreated on each restart (in-memory)
   - Sample data auto-loaded via DataInitializer

### Development Tips

1. **Hot Reload**: Both frontend and backend support hot reload during development

2. **API Testing**: Use the provided test scripts in `/backend/` for comprehensive API testing

3. **TypeScript**: Frontend uses strict TypeScript - ensure all interfaces match backend DTOs

4. **Error Handling**: Check browser console and network tab for debugging

## 🚀 Deployment

### Backend
```bash
cd backend
./mvnw clean package
java -jar target/quiz-central-backend-0.0.1-SNAPSHOT.jar
```

### Frontend
```bash
cd frontend
npm run build
# Deploy build/ folder to web server
```

### Production Considerations
- Replace H2 with PostgreSQL/MySQL for persistence
- Configure proper CORS for production domains
- Set up SSL/HTTPS
- Configure proper logging and monitoring
- Add authentication and authorization

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Development Guidelines
- Follow existing code style and patterns
- Update TypeScript interfaces when changing APIs
- Test both mock and real API modes
- Update documentation for new features
- Ensure responsive design compatibility

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🔗 Links

- **Frontend Documentation**: [frontend/README.md](frontend/README.md)
- **Backend Documentation**: [backend/README.md](backend/README.md)
- **API Documentation**: [backend/API-TESTING.md](backend/API-TESTING.md)
- **H2 Console**: http://localhost:3001/h2-console (when backend is running)
