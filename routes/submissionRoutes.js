const express = require('express');
const router = express.Router();
const SubmissionController = require('../controllers/submissionController');
const authService = require('../services/authService');

// POST /api/submissions - Submit quiz answers and get score (public access)
router.post('/', SubmissionController.submitAnswers);

// GET /api/submissions/quiz/:quizId - Get quiz statistics (requires authentication and ownership)
router.get('/quiz/:quizId', authService.authenticateToken.bind(authService), SubmissionController.getQuizStats);

module.exports = router;
