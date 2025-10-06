const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const authService = require('../services/authService');

// POST /api/auth/register - Register a new user
router.post('/register', AuthController.register);

// POST /api/auth/login - Login user
router.post('/login', AuthController.login);

// GET /api/auth/me - Get current user profile (requires authentication)
router.get('/me', authService.authenticateToken.bind(authService), AuthController.getProfile);

// POST /api/auth/logout - Logout user
router.post('/logout', authService.authenticateToken.bind(authService), AuthController.logout);

module.exports = router;
