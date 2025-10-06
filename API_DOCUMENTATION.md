# Quiz API Documentation

## Overview
This is a RESTful API for a quiz application with authentication and authorization. Users can create quizzes, add questions, and manage their content.

## Authentication
The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Base URL
```
http://localhost:3000/api
```

## Endpoints

### Authentication Endpoints

#### Register User
- **POST** `/auth/register`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "_id": "user_id",
        "email": "user@example.com",
        "createdAt": "2024-01-01T00:00:00.000Z"
      },
      "token": "jwt_token_here"
    },
    "message": "User registered successfully"
  }
  ```

#### Login User
- **POST** `/auth/login`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response:** Same as register

#### Get User Profile
- **GET** `/auth/me`
- **Headers:** `Authorization: Bearer <token>`
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "_id": "user_id",
        "email": "user@example.com",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    }
  }
  ```

### Quiz Endpoints

#### Create Quiz
- **POST** `/quizzes`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  ```json
  {
    "title": "My Quiz Title"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "quizId": "quiz_id_here",
      "title": "My Quiz Title",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "message": "Quiz created successfully"
  }
  ```

#### Get User's Quizzes
- **GET** `/quizzes/my`
- **Headers:** `Authorization: Bearer <token>`
- **Response:**
  ```json
  {
    "success": true,
    "data": [
      {
        "quizId": "quiz_id",
        "title": "Quiz Title",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "questionCount": 5
      }
    ],
    "count": 1
  }
  ```

#### Get Quiz Details (Public)
- **GET** `/quizzes/:id`
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "quizId": "quiz_id",
      "title": "Quiz Title",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "questionCount": 2,
      "questions": [
        {
          "id": "question_id",
          "text": "What is 2+2?",
          "type": "single_choice",
          "options": [
            {"id": "option_id", "text": "3"},
            {"id": "option_id", "text": "4"},
            {"id": "option_id", "text": "5"}
          ]
        }
      ]
    }
  }
  ```

#### Delete Quiz
- **DELETE** `/quizzes/:id`
- **Headers:** `Authorization: Bearer <token>`

### Question Endpoints

#### Add Question to Quiz
- **POST** `/questions`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  ```json
  {
    "quizId": "quiz_id_here",
    "text": "What is the capital of France?",
    "type": "single_choice",
    "options": ["London", "Paris", "Berlin", "Madrid"],
    "correctOption": 1
  }
  ```

**Question Types:**
- `single_choice`: Only one correct answer
- `text`: Text-based question with optional correct answer

**For text questions:**
```json
{
  "quizId": "quiz_id_here",
  "text": "Explain what is JavaScript?",
  "type": "text",
  "correctOption": "JavaScript is a programming language"
}
```


#### Get Quiz Questions (Public)
- **GET** `/questions/quiz/:quizId`
- **Response:**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "question_id",
        "text": "Question text",
        "type": "single_choice",
        "options": [
          {"id": "option_id", "text": "Option 1"},
          {"id": "option_id", "text": "Option 2"}
        ]
      }
    ],
    "count": 1,
    "quizId": "quiz_id"
  }
  ```

#### Get Specific Question
- **GET** `/questions/:id`
- **Headers:** `Authorization: Bearer <token>` (optional - shows correct answers if owner)

#### Delete Question
- **DELETE** `/questions/:id`
- **Headers:** `Authorization: Bearer <token>`

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error Type",
  "message": "Detailed error message"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `404` - Not Found
- `409` - Conflict (user already exists)
- `500` - Internal Server Error

## Example Usage Flow

1. **Register/Login** to get a JWT token
2. **Create a quiz** using the token
3. **Add questions** to the quiz with different types
4. **Share quiz ID** for others to take the quiz
5. **View quiz** publicly (without correct answers)

## Database
- **MongoDB** with Mongoose ODM
- **Collections:** users, quizzes, questions
- **Authentication:** JWT tokens with bcrypt password hashing
