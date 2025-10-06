const express = require('express');
const router = express.Router();
const QuizController = require('../controllers/quizController');
const authService = require('../services/authService');

// POST /api/quizzes - Create a new quiz (requires authentication)
router.post('/', authService.authenticateToken.bind(authService), QuizController.createQuiz);

// GET /api/quizzes/my - Get user's own quizzes (requires authentication)
router.get('/my', authService.authenticateToken.bind(authService), QuizController.getMyQuizzes);

// GET /api/quizzes/:id - Get quiz details (public access)
router.get('/:id', QuizController.getQuiz);

// DELETE /api/quizzes/:id - Delete quiz (requires authentication and ownership)
router.delete('/:id', authService.authenticateToken.bind(authService), QuizController.deleteQuiz);

module.exports = router;
