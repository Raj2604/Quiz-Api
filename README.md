# Quiz Application API

A comprehensive RESTful API for a quiz application built with Node.js, Express.js, and JavaScript.


## 🚀 Getting Started

Follow the steps below to set up and run this project locally.
###  Local Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/Quiz-Api.git
   cd Quiz-Api
2. **install dependencies**
     npm install
3. **Start the development server**
   npm start
   
##  Running Test Cases using Postman

You can test all API endpoints effortlessly using **Postman**.

1. Open **Postman**.
2. Click on **Import** (top-left corner).
3. Select and import the provided `postman_collection.json` file.
4. Once imported, the collection will appear in your workspace with all pre-configured API requests.
5. Make sure your local server is running.
6. Execute the requests to verify the API functionality.


## Features

### Core Features 
- **Quiz Management**: Create quizzes with titles
- **Question Management**: Add questions to quizzes with multiple choice, single choice, and text-based options
- **Quiz Taking**: Fetch questions without answers and submit answers for scoring
- **Scoring System**: Calculate scores and percentages for quiz submissions

### Bonus Features ✨
- **Comprehensive Validation**: Question type validation, answer validation, and text length limits
- **Quiz Listing**: Retrieve all available quizzes
- **Unit Tests**: Complete test coverage for all core functionality
- **Error Handling**: Comprehensive error handling with meaningful messages
- **Security**: Rate limiting, CORS
## API Endpoints

### Quiz Management

#### GET /api/quizzes
List all available quizzes.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "JavaScript Fundamentals Quiz",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "questionCount": 3
    }
  ],
  "count": 1
}
```

#### POST /api/quizzes
Create a new quiz.

**Request Body:**
```json
{
  "title": "My New Quiz"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 2,
    "title": "My New Quiz",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "questionCount": 0
  },
  "message": "Quiz created successfully"
}
```

#### GET /api/quizzes/:id
Get details of a specific quiz.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "JavaScript Fundamentals Quiz",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "questionCount": 3,
    "questions": [
      {
        "id": 1,
        "text": "What is the correct way to declare a variable in JavaScript?",
        "type": "single_choice",
        "optionCount": 4
      }
    ]
  }
}
```

### Question Management

#### POST /api/questions
Add a question to a quiz.

**Request Body:**
```json
{
  "quizId": 1,
  "text": "What is 2 + 2?",
  "type": "multiple_choice",
  "options": [
    { "text": "3", "isCorrect": false },
    { "text": "4", "isCorrect": true },
    { "text": "5", "isCorrect": false }
  ]
}
```

**Question Types:**
- `multiple_choice`: Multiple correct answers allowed
- `single_choice`: Only one correct answer allowed
- `text`: Text-based answers (max 300 characters)

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 4,
    "text": "What is 2 + 2?",
    "type": "multiple_choice",
    "optionCount": 3,
    "quizId": 1
  },
  "message": "Question added successfully"
}
```

#### GET /api/questions/quiz/:quizId
Get all questions for a quiz (without correct answers).

**Response:**
```json
{
  "success": true,
    "data": [
      {
        "id": 1,
        "text": "What is the correct way to declare a variable in JavaScript?",
        "type": "single_choice",
        "options": [
          { "id": 1, "text": "var myVar = 5;" },
          { "id": 2, "text": "variable myVar = 5;" },
          { "id": 3, "text": "v myVar = 5;" },
          { "id": 4, "text": "declare myVar = 5;" }
        ]
      }
    ],
    "count": 1,
    "quizId": 1
}
```

#### GET /api/questions/:id
Get a specific question with all details.

### Quiz Submissions

#### POST /api/submissions
Submit answers for a quiz and get a score.

**Request Body:**
```json
{
  "quizId": 1,
  "submissions": [
    { "questionId": 1, "selectedOptionId": 1 },
    { "questionId": 2, "selectedOptionId": 5 }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "score": 2,
    "total": 3,
    "percentage": 67,
    "quizId": 1,
    "submittedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Answers submitted successfully"
}
```

### Health Check

#### GET /health
Check if the API is running.

**Response:**
```json
{
  "status": "OK",
  "message": "Quiz API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Validation Rules

### Quiz Validation
- Title is required and must be 200 characters or less

### Question Validation
- Text is required and must be 500 characters or less
- Type must be one of: `multiple_choice`, `single_choice`, `text`
- Multiple choice and single choice questions must have at least 2 options
- Questions cannot have more than 6 options
- At least one option must be marked as correct
- Single choice questions can only have one correct answer
- Option text must be 200 characters or less
- Text answers must be 300 characters or less

### Submission Validation
- Quiz ID is required
- Submissions must be an array with at least one submission
- Each submission must have `questionId` and `selectedOptionId`
- All questions and options must exist

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The API will be available at `http://localhost:3000`

## Testing

Run all tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Generate coverage report:
```bash
npm test -- --coverage
```

## Project Structure

```
quiz-api/
├── controllers/          # Request handlers
│   ├── quizController.js
│   ├── questionController.js
│   └── submissionController.js
├── database/            # In-memory database
│   └── database.js
├── models/              # Data models
│   ├── Quiz.js
│   ├── Question.js
│   └── Option.js
├── routes/              # API routes
│   ├── quizRoutes.js
│   ├── questionRoutes.js
│   └── submissionRoutes.js
├── server.js            # Main server file
├── package.json         # Dependencies and scripts
├── jest.config.js       # Jest configuration
└── README.md           # This file
```

## Error Handling

The API provides comprehensive error handling with meaningful error messages:

- **400 Bad Request**: Validation errors, missing required fields
- **404 Not Found**: Quiz or question not found
- **500 Internal Server Error**: Server-side errors

All errors follow this format:
```json
{
  "success": false,
  "error": "Error Type",
  "message": "Detailed error message"
}
```

## Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Cross-origin resource sharing enabled
- **Input Validation**: Comprehensive validation for all inputs

## Sample Data

The API comes with sample data including:
- A JavaScript Fundamentals Quiz with 2 questions
- single choice, and text-based questions
- Various validation examples




