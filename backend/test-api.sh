#!/bin/bash

# Quiz Central Backend API Test Script
# Make sure the Spring Boot application is running on http://localhost:3001

BASE_URL="http://localhost:3001/api"
CONTENT_TYPE="Content-Type: application/json"

echo "🚀 Starting Quiz Central API Tests"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print test headers
print_test() {
    echo -e "\n${BLUE}📋 Test: $1${NC}"
    echo "----------------------------------------"
}

# Function to print success
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Function to print error
print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Function to print info
print_info() {
    echo -e "${YELLOW}ℹ️  $1${NC}"
}

# Function to check if server is running
check_server() {
    print_test "Server Health Check"
    if curl -s "$BASE_URL/../actuator/health" > /dev/null 2>&1; then
        print_success "Server is running"
    elif curl -s "$BASE_URL/quizzes" > /dev/null 2>&1; then
        print_success "Server is running (health endpoint not available)"
    else
        print_error "Server is not running on $BASE_URL"
        print_info "Please start the Spring Boot application first: ./mvnw spring-boot:run"
        exit 1
    fi
}

# Test 1: Get All Quizzes
test_get_all_quizzes() {
    print_test "GET /api/quizzes - Get All Quizzes"
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/quizzes")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 200 ]; then
        print_success "Status: $http_code"
        quiz_count=$(echo $body | jq length 2>/dev/null || echo "Could not parse JSON")
        print_info "Retrieved $quiz_count quizzes"
        echo "$body" | jq '.[0].title' 2>/dev/null || echo "First quiz: $body" | head -c 100
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 2: Get Quiz by ID
test_get_quiz_by_id() {
    print_test "GET /api/quizzes/{id} - Get Quiz by ID"
    
    # Test with ID 1
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/quizzes/1")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 200 ]; then
        print_success "Status: $http_code"
        quiz_title=$(echo $body | jq -r '.title' 2>/dev/null || echo "Could not parse title")
        print_info "Quiz title: $quiz_title"
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 3: Get Quiz Categories
test_get_categories() {
    print_test "GET /api/quizzes/categories - Get All Categories"
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/quizzes/categories")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 200 ]; then
        print_success "Status: $http_code"
        print_info "Categories: $body"
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 4: Search Quizzes
test_search_quizzes() {
    print_test "GET /api/quizzes/search - Search Quizzes"
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/quizzes/search?keyword=JavaScript")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 200 ]; then
        print_success "Status: $http_code"
        quiz_count=$(echo $body | jq length 2>/dev/null || echo "Could not count")
        print_info "Found $quiz_count quizzes matching 'JavaScript'"
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 5: Get Quizzes by Category
test_get_quizzes_by_category() {
    print_test "GET /api/quizzes/category/{category} - Get Quizzes by Category"
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/quizzes/category/JavaScript")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 200 ]; then
        print_success "Status: $http_code"
        quiz_count=$(echo $body | jq length 2>/dev/null || echo "Could not count")
        print_info "Found $quiz_count JavaScript quizzes"
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 6: Create New Quiz
test_create_quiz() {
    print_test "POST /api/quizzes - Create New Quiz"
    
    # Sample quiz data
    quiz_data='{
        "title": "Test Quiz API",
        "description": "A test quiz created via API",
        "category": "Testing",
        "difficulty": "easy",
        "duration": 5,
        "questions": [
            {
                "question": "What is 2 + 2?",
                "options": ["3", "4", "5", "6"],
                "correctAnswer": 1,
                "explanation": "Basic arithmetic: 2 + 2 = 4"
            },
            {
                "question": "Which is a programming language?",
                "options": ["HTML", "CSS", "JavaScript", "JSON"],
                "correctAnswer": 2,
                "explanation": "JavaScript is a programming language, while others are markup/data formats"
            }
        ]
    }'
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/quizzes" \
        -H "$CONTENT_TYPE" \
        -d "$quiz_data")
    
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 201 ]; then
        print_success "Status: $http_code - Quiz created successfully"
        created_quiz_id=$(echo $body | jq -r '.id' 2>/dev/null || echo "Could not parse ID")
        print_info "Created quiz ID: $created_quiz_id"
        # Store the ID for later tests
        echo "$created_quiz_id" > /tmp/quiz_test_id.txt
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 7: Submit Quiz Attempt
test_submit_quiz_attempt() {
    print_test "POST /api/quiz-attempts - Submit Quiz Attempt"
    
    # Submit attempt for quiz ID 1
    attempt_data='{
        "quizId": 1,
        "answers": {
            "1": 0,
            "2": 1,
            "3": 2
        },
        "timeSpent": 300,
        "userId": 1
    }'
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/quiz-attempts" \
        -H "$CONTENT_TYPE" \
        -d "$attempt_data")
    
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 201 ]; then
        print_success "Status: $http_code - Quiz attempt submitted successfully"
        attempt_id=$(echo $body | jq -r '.id' 2>/dev/null || echo "Could not parse ID")
        score=$(echo $body | jq -r '.score' 2>/dev/null || echo "Could not parse score")
        print_info "Attempt ID: $attempt_id, Score: $score"
        # Store the attempt ID for later tests
        echo "$attempt_id" > /tmp/attempt_test_id.txt
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 8: Get Quiz Results
test_get_quiz_results() {
    print_test "GET /api/quiz-attempts/{id}/results - Get Quiz Results"
    
    # Try to read the attempt ID from previous test
    if [ -f /tmp/attempt_test_id.txt ]; then
        attempt_id=$(cat /tmp/attempt_test_id.txt)
    else
        attempt_id=1  # Fallback ID
        print_info "Using fallback attempt ID: $attempt_id"
    fi
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/quiz-attempts/$attempt_id/results")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 200 ]; then
        print_success "Status: $http_code"
        percentage=$(echo $body | jq -r '.percentage' 2>/dev/null || echo "Could not parse percentage")
        correct=$(echo $body | jq -r '.correctAnswers' 2>/dev/null || echo "Could not parse correct answers")
        total=$(echo $body | jq -r '.totalQuestions' 2>/dev/null || echo "Could not parse total questions")
        print_info "Results: $correct/$total correct ($percentage%)"
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 9: Get User Attempts
test_get_user_attempts() {
    print_test "GET /api/quiz-attempts/user - Get User Attempts"
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/quiz-attempts/user?userId=1")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 200 ]; then
        print_success "Status: $http_code"
        attempt_count=$(echo $body | jq length 2>/dev/null || echo "Could not count")
        print_info "User has $attempt_count attempts"
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 10: Get Quiz Attempts
test_get_quiz_attempts() {
    print_test "GET /api/quiz-attempts/quiz/{id} - Get All Attempts for a Quiz"
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/quiz-attempts/quiz/1")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 200 ]; then
        print_success "Status: $http_code"
        attempt_count=$(echo $body | jq length 2>/dev/null || echo "Could not count")
        print_info "Quiz has $attempt_count attempts"
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 11: Get Quiz Stats
test_get_quiz_stats() {
    print_test "GET /api/quiz-attempts/quiz/{id}/stats - Get Quiz Statistics"
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/quiz-attempts/quiz/1/stats")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 200 ]; then
        print_success "Status: $http_code"
        total_attempts=$(echo $body | jq -r '.totalAttempts' 2>/dev/null || echo "Could not parse")
        avg_score=$(echo $body | jq -r '.averageScore' 2>/dev/null || echo "Could not parse")
        print_info "Stats: $total_attempts attempts, avg score: $avg_score"
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 12: Update Quiz (if created one exists)
test_update_quiz() {
    print_test "PUT /api/quizzes/{id} - Update Quiz"
    
    # Try to read the created quiz ID from previous test
    if [ -f /tmp/quiz_test_id.txt ]; then
        quiz_id=$(cat /tmp/quiz_test_id.txt)
        print_info "Updating quiz ID: $quiz_id"
    else
        print_info "Skipping update test - no quiz ID available from create test"
        return
    fi
    
    # Updated quiz data
    updated_quiz_data='{
        "title": "Updated Test Quiz API",
        "description": "An updated test quiz via API",
        "category": "Testing",
        "difficulty": "medium",
        "duration": 10,
        "questions": [
            {
                "question": "What is 3 + 3?",
                "options": ["5", "6", "7", "8"],
                "correctAnswer": 1,
                "explanation": "Basic arithmetic: 3 + 3 = 6"
            }
        ]
    }'
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X PUT "$BASE_URL/quizzes/$quiz_id" \
        -H "$CONTENT_TYPE" \
        -d "$updated_quiz_data")
    
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 200 ]; then
        print_success "Status: $http_code - Quiz updated successfully"
        updated_title=$(echo $body | jq -r '.title' 2>/dev/null || echo "Could not parse title")
        print_info "Updated title: $updated_title"
    else
        print_error "Status: $http_code"
        echo "Response: $body"
    fi
}

# Test 13: Test Error Handling - Get Non-existent Quiz
test_error_handling() {
    print_test "Error Handling - GET Non-existent Quiz"
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/quizzes/99999")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 404 ]; then
        print_success "Status: $http_code - Correctly returned 404 for non-existent quiz"
        error_message=$(echo $body | jq -r '.message' 2>/dev/null || echo "Could not parse error message")
        print_info "Error message: $error_message"
    else
        print_error "Status: $http_code - Expected 404"
        echo "Response: $body"
    fi
}

# Test 14: Test Validation - Create Invalid Quiz
test_validation_error() {
    print_test "Validation Testing - Create Invalid Quiz"
    
    # Quiz with missing required fields
    invalid_quiz_data='{
        "title": "",
        "description": "",
        "difficulty": "invalid",
        "duration": 0
    }'
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/quizzes" \
        -H "$CONTENT_TYPE" \
        -d "$invalid_quiz_data")
    
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    body=$(echo $response | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$http_code" -eq 400 ]; then
        print_success "Status: $http_code - Correctly returned 400 for validation errors"
        print_info "Validation working correctly"
    else
        print_error "Status: $http_code - Expected 400 for validation errors"
        echo "Response: $body"
    fi
}

# Test 15: Delete Quiz (cleanup)
test_delete_quiz() {
    print_test "DELETE /api/quizzes/{id} - Delete Quiz"
    
    # Try to read the created quiz ID from previous test
    if [ -f /tmp/quiz_test_id.txt ]; then
        quiz_id=$(cat /tmp/quiz_test_id.txt)
        print_info "Deleting quiz ID: $quiz_id"
    else
        print_info "Skipping delete test - no quiz ID available from create test"
        return
    fi
    
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X DELETE "$BASE_URL/quizzes/$quiz_id")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    
    if [ "$http_code" -eq 204 ]; then
        print_success "Status: $http_code - Quiz deleted successfully"
    else
        print_error "Status: $http_code - Expected 204"
    fi
}

# Cleanup function
cleanup() {
    print_info "Cleaning up temporary files..."
    rm -f /tmp/quiz_test_id.txt /tmp/attempt_test_id.txt
}

# Main execution
main() {
    # Check if jq is available for JSON parsing
    if ! command -v jq &> /dev/null; then
        print_info "jq is not installed. Install it for better JSON parsing: brew install jq"
    fi
    
    # Run all tests
    check_server
    test_get_all_quizzes
    test_get_quiz_by_id
    test_get_categories
    test_search_quizzes
    test_get_quizzes_by_category
    test_create_quiz
    test_submit_quiz_attempt
    test_get_quiz_results
    test_get_user_attempts
    test_get_quiz_attempts
    test_get_quiz_stats
    test_update_quiz
    test_error_handling
    test_validation_error
    test_delete_quiz
    
    echo -e "\n${GREEN}🎉 API Testing Complete!${NC}"
    echo "=================================="
    
    # Cleanup
    cleanup
}

# Set trap for cleanup on exit
trap cleanup EXIT

# Run main function
main
