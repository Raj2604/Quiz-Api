const express = require('express');
const router = express.Router();
const QuestionController = require('../controllers/questionController');
const authService = require('../services/authService');

// POST /api/questions - Add questions to a quiz (requires authentication)
router.post('/', authService.authenticateToken.bind(authService), QuestionController.addQuestion);

// GET /api/questions/quiz/:quizId - Get quiz questions (without answers) - public access
router.get('/quiz/:quizId', QuestionController.getQuizQuestions);

// GET /api/questions/:id - Get a specific question (with answers for owner)
router.get('/:id', QuestionController.getQuestion);

// DELETE /api/questions/:id - Delete a question (requires authentication and ownership)
router.delete('/:id', authService.authenticateToken.bind(authService), QuestionController.deleteQuestion);

module.exports = router;
