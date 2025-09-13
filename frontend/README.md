# Quiz Central Frontend

A React TypeScript application for the Quiz Central platform, providing an interactive quiz-taking experience.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Backend API running on port 3001

### Setup
1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment (optional):
   ```bash
   cp .env.example .env
   # Edit .env if needed
   ```

3. Start development server:
   ```bash
   npm start
   ```

The application will be available at `http://localhost:3000`

## 🛠 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
# API Configuration
REACT_APP_API_URL=http://localhost:3001/api

# Set to 'true' to use mock data instead of real API
REACT_APP_USE_MOCK_DATA=false
```

## Available Scripts

### `npm start`
Development server with hot reload

### `npm test`
Run test suite

### `npm run build`
Production build

### `npm run eject`
Eject from Create React App (one-way operation)

## 🔌 API Integration

### Backend Requirements
The frontend expects a Spring Boot backend with:
- CORS enabled for `localhost:3000`
- REST API at `http://localhost:3001/api`
- JSON responses with numeric IDs

### Main Endpoints
- `GET /api/quizzes` - Fetch all quizzes
- `GET /api/quizzes/{id}` - Get quiz by ID
- `POST /api/quizzes` - Create new quiz
- `POST /api/quiz-attempts` - Submit quiz attempt
- `GET /api/quiz-attempts/{id}/results` - Get quiz results

### Mock Mode
For development without backend, set:
```env
REACT_APP_USE_MOCK_DATA=true
```

## 🚦 Troubleshooting

### Common Issues
1. **API Connection Failed**
   - Ensure backend is running on port 3001
   - Check CORS configuration

2. **Environment Variables**
   - Create `.env` file with proper configuration
   - Restart development server after changes

3. **Type Errors**
   - Ensure all IDs are numeric (not strings)
   - Check interface compatibility between frontend/backend

## 📊 Features
- ✅ Interactive quiz taking with timer
- ✅ Real-time answer tracking
- ✅ Detailed results with explanations
- ✅ Quiz creation and editing
- ✅ Responsive design
- ✅ Mock data mode for development
