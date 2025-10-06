# Postman Testing Guide for Quiz API

## Base URL
```
http://localhost:3000/api
```


## 1. User Registration

**Request Type:** `POST`
**URL:** `http://localhost:3000/api/auth/register`
**Headers:**
```
Content-Type: application/json
```
**Body (raw JSON):**
```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id_here",
      "email": "test@example.com",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "jwt_token_here"
  },
    "message": "User registered successfully"
}
```

**Note:** Copy the `token` from the response - you'll need it for authenticated requests!

---

## 2. User Login

**Request Type:** `POST`
**URL:** `http://localhost:3000/api/auth/login`
**Headers:**
```
Content-Type: application/json
```
**Body (raw JSON):**
```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

**Expected Response:** Same as registration

---

## 3. Get User Profile

**Request Type:** `GET`
**URL:** `http://localhost:3000/api/auth/me`
**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json
```
**Body:** None

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id_here",
      "email": "test@example.com",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

## 4. Create a Quiz

**Request Type:** `POST`
**URL:** `http://localhost:3000/api/quizzes`
**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json
```
**Body (raw JSON):**
```json
{
  "title": "JavaScript Fundamentals Quiz"
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "quizId": "quiz_id_here",
    "title": "JavaScript Fundamentals Quiz",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Quiz created successfully"
}
```

**Note:** Copy the `quizId` from the response - you'll need it for adding questions!

---

## 5. Get User's Quizzes

**Request Type:** `GET`
**URL:** `http://localhost:3000/api/quizzes/my`
**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json
```
**Body:** None

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "quizId": "quiz_id_here",
      "title": "JavaScript Fundamentals Quiz",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "questionCount": 0
    }
  ],
  "count": 1
}
```

---

## 6. Add Single Choice Question

**Request Type:** `POST`
**URL:** `http://localhost:3000/api/questions`
**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json
```
**Body (raw JSON):**
```json
{
  "quizId": "YOUR_QUIZ_ID_HERE",
  "text": "What is the correct way to declare a variable in JavaScript?",
  "type": "single_choice",
  "options": [
    "var myVar = 5;",
    "variable myVar = 5;",
    "v myVar = 5;",
    "declare myVar = 5;"
  ],
  "correctOption": 0
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "questionId": "question_id_here",
    "text": "What is the correct way to declare a variable in JavaScript?",
    "type": "single_choice",
    "optionCount": 4,
    "quizId": "quiz_id_here"
  },
  "message": "Question added successfully"
}
```

---


## 7. Add Text Question

**Request Type:** `POST`
**URL:** `http://localhost:3000/api/questions`
**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json
```
**Body (raw JSON):**
```json
{
  "quizId": "YOUR_QUIZ_ID_HERE",
  "text": "Explain what a closure is in JavaScript (max 300 characters).",
  "type": "text",
  "correctOption": "A closure is a function that has access to variables in its outer scope even after the outer function has returned."
}
```

**Note:** For text questions, `correctOption` is a string (the correct answer).

---

## 8. Get Quiz Questions (Public Access)

**Request Type:** `GET`
**URL:** `http://localhost:3000/api/questions/quiz/YOUR_QUIZ_ID_HERE`
**Headers:** None required
**Body:** None

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "question_id_here",
      "text": "What is the correct way to declare a variable in JavaScript?",
      "type": "single_choice",
      "options": [
        {"id": "option_id", "text": "var myVar = 5;"},
        {"id": "option_id", "text": "variable myVar = 5;"},
        {"id": "option_id", "text": "v myVar = 5;"},
        {"id": "option_id", "text": "declare myVar = 5;"}
      ]
    }
  ],
  "count": 1,
  "quizId": "quiz_id_here"
}
```

**Note:** This endpoint doesn't show correct answers - it's for public quiz taking.

---

## 11. Get Quiz Details (Public Access)

**Request Type:** `GET`
**URL:** `http://localhost:3000/api/quizzes/YOUR_QUIZ_ID_HERE`
**Headers:** None required
**Body:** None

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "quizId": "quiz_id_here",
    "title": "JavaScript Fundamentals Quiz",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "questionCount": 3,
    "questions": [
      {
        "id": "question_id",
        "text": "Question text here",
        "type": "single_choice",
        "options": [
          {"id": "option_id", "text": "Option 1"},
          {"id": "option_id", "text": "Option 2"}
        ]
      }
    ]
  }
}
```

---

## 10. Get Specific Question (With Answers for Owner)

**Request Type:** `GET`
**URL:** `http://localhost:3000/api/questions/YOUR_QUESTION_ID_HERE`
**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json
```
**Body:** None

**Expected Response (for quiz owner):**
```json
{
  "success": true,
  "data": {
    "questionId": "question_id_here",
    "text": "What is the correct way to declare a variable in JavaScript?",
    "type": "single_choice",
    "options": [
      {"id": "option_id", "text": "var myVar = 5;", "isCorrect": true},
      {"id": "option_id", "text": "variable myVar = 5;", "isCorrect": false},
      {"id": "option_id", "text": "v myVar = 5;", "isCorrect": false},
      {"id": "option_id", "text": "declare myVar = 5;", "isCorrect": false}
    ]
  }
}
```

**Note:** Only quiz owners see the `isCorrect` field.

---

## 11. Delete a Question

**Request Type:** `DELETE`
**URL:** `http://localhost:3000/api/questions/YOUR_QUESTION_ID_HERE`
**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json
```
**Body:** None

**Expected Response:**
```json
{
  "success": true,
  "message": "Question deleted successfully"
}
```

---

## 12. Delete a Quiz

**Request Type:** `DELETE`
**URL:** `http://localhost:3000/api/quizzes/YOUR_QUIZ_ID_HERE`
**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json
```
**Body:** None

**Expected Response:**
```json
{
  "success": true,
  "message": "Quiz deleted successfully"
}
```

---

## 13. Submit Quiz Answers

**Request Type:** `POST`
**URL:** `http://localhost:3000/api/submissions`
**Headers:**
```
Content-Type: application/json
```
**Body (raw JSON):**
```json
{
  "quizId": "YOUR_QUIZ_ID_HERE",
  "submissions": [
    {
      "questionId": "question_id_1",
      "selectedOptionId": "option_id_1"
    },
    {
      "questionId": "question_id_2", 
      "selectedOptionId": "option_id_2"
    }
  ]
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "score": 2,
    "total": 3,
    "percentage": 67,
    "quizId": "quiz_id_here",
    "submittedAt": "2024-01-01T00:00:00.000Z",
    "submissions": [
      {
        "questionId": "question_id_1",
        "selectedOptionId": "option_id_1",
        "isCorrect": true,
        "questionText": "What is 2+2?",
        "selectedOptionText": "4"
      },
      {
        "questionId": "question_id_2",
        "selectedOptionId": "option_id_2", 
        "isCorrect": false,
        "questionText": "What is the capital of France?",
        "selectedOptionText": "London"
      }
    ]
  },
  "message": "Answers submitted successfully"
}
```

**Note:** This endpoint is public - no authentication required. It returns detailed results showing which answers were correct/incorrect.

---

## 14. Get Quiz Statistics (For Quiz Owners)

**Request Type:** `GET`
**URL:** `http://localhost:3000/api/submissions/quiz/YOUR_QUIZ_ID_HERE`
**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json
```
**Body:** None

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "quizId": "quiz_id_here",
    "quizTitle": "JavaScript Fundamentals Quiz",
    "totalQuestions": 3,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "questionStats": [
      {
        "questionId": "question_id_1",
        "questionText": "What is 2+2?",
        "questionType": "single_choice",
        "totalOptions": 4
      }
    ]
  }
}
```

**Note:** This endpoint requires authentication and quiz ownership.

---

## Testing Workflow in Postman

### Step-by-Step Testing Process:

1. **Register a User**
   - Create a new user account
   - Copy the JWT token from response

2. **Set up Authorization**
   - In Postman, go to Authorization tab
   - Select "Bearer Token"
   - Paste your JWT token
   - This will automatically add the Authorization header to all requests

3. **Create a Quiz**
   - Use the token to create a quiz
   - Copy the quizId from response

4. **Add Questions**
   - Add different types of questions to your quiz
   - Use the quizId in each request

5. **Test Public Access**
   - Remove Authorization header
   - Test getting quiz questions (should not show correct answers)

6. **Test Owner Access**
   - Add Authorization header back
   - Test getting specific questions (should show correct answers)

### Common Error Responses:

**401 Unauthorized:**
```json
{
  "success": false,
  "error": "Authentication failed",
  "message": "Invalid or expired token"
}
```

**400 Bad Request:**
```json
{
  "success": false,
  "error": "Validation Error",
  "message": "Quiz title is required"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": "Not Found",
  "message": "Quiz not found"
}
```

### Tips for Testing:

1. **Save IDs**: Always copy and save the `quizId` and `questionId` from responses
2. **Use Environment Variables**: In Postman, create environment variables for:
   - `base_url`: `http://localhost:3000/api`
   - `token`: Your JWT token
   - `quiz_id`: Your quiz ID
3. **Test Error Cases**: Try invalid data to test validation
4. **Test Authorization**: Try accessing protected endpoints without tokens
5. **Test Different Question Types**: Make sure to test all three question types

### Postman Collection Setup:

1. Create a new Collection called "Quiz API"
2. Add all the requests above
3. Set up environment variables
4. Use the Authorization tab to set Bearer token for the collection
5. Save the collection for future use
