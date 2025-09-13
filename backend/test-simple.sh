#!/bin/bash

# Simple Quiz Central API Test Script
# Usage: ./test-simple.sh

BASE_URL="http://localhost:3001/api"

echo "🚀 Testing Quiz Central API"
echo "============================"

# Test 1: Get all quizzes
echo -e "\n1️⃣  Testing GET /api/quizzes"
curl -s "$BASE_URL/quizzes" | jq '.[].title' || echo "❌ Failed or jq not installed"

# Test 2: Get specific quiz
echo -e "\n2️⃣  Testing GET /api/quizzes/1"
curl -s "$BASE_URL/quizzes/1" | jq '.title' || echo "❌ Failed or jq not installed"

# Test 3: Get categories
echo -e "\n3️⃣  Testing GET /api/quizzes/categories"
curl -s "$BASE_URL/quizzes/categories" | jq '.' || echo "❌ Failed or jq not installed"

# Test 4: Submit a quiz attempt
echo -e "\n4️⃣  Testing POST /api/quiz-attempts"
curl -s -X POST "$BASE_URL/quiz-attempts" \
  -H "Content-Type: application/json" \
  -d '{
    "quizId": 1,
    "answers": {"1": 0, "2": 1, "3": 2},
    "timeSpent": 180,
    "userId": 1
  }' | jq '.score' || echo "❌ Failed or jq not installed"

# Test 5: Create a new quiz
echo -e "\n5️⃣  Testing POST /api/quizzes"
curl -s -X POST "$BASE_URL/quizzes" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Simple Test Quiz",
    "description": "A quick test quiz",
    "category": "Testing",
    "difficulty": "easy",
    "duration": 5,
    "questions": [{
      "question": "What is 1+1?",
      "options": ["1", "2", "3", "4"],
      "correctAnswer": 1,
      "explanation": "Basic math"
    }]
  }' | jq '.title' || echo "❌ Failed or jq not installed"

echo -e "\n✅ Basic API tests completed!"

# Test server health
echo -e "\n🔍 Server Health Check:"
if curl -s "$BASE_URL/quizzes" > /dev/null; then
    echo "✅ Server is responding"
else
    echo "❌ Server is not responding. Make sure it's running on port 3001"
fi
