const User = require('../models/User');
const authService = require('../services/authService');

class AuthController {
  // POST /api/auth/register - Register a new user
  static async register(req, res) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Email and password are required'
        });
      }

      // Validate email format
      if (!authService.validateEmail(email)) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Please provide a valid email address'
        });
      }

      // Validate password strength
      const passwordValidation = authService.validatePassword(password);
      if (!passwordValidation.valid) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: passwordValidation.message
        });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: 'Conflict',
          message: 'User with this email already exists'
        });
      }

      // Hash password and create user
      const hashedPassword = await authService.hashPassword(password);
      const user = new User({
        email: email.toLowerCase(),
        password: hashedPassword
      });

      await user.save();

      // Generate token
      const token = authService.generateToken(user._id, user.email);

      res.status(201).json({
        success: true,
        data: {
          user: user.toSafeObject(),
          token
        },
        message: 'User registered successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to register user',
        message: error.message
      });
    }
  }

  // POST /api/auth/login - Login user
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Email and password are required'
        });
      }

      // Find user by email
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Authentication failed',
          message: 'Invalid email or password'
        });
      }

      // Verify password
      const isPasswordValid = await authService.comparePassword(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          error: 'Authentication failed',
          message: 'Invalid email or password'
        });
      }

      // Update last login
      await user.updateLastLogin();

      // Generate token
      const token = authService.generateToken(user._id, user.email);

      res.status(200).json({
        success: true,
        data: {
          user: user.toSafeObject(),
          token
        },
        message: 'Login successful'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to login',
        message: error.message
      });
    }
  }

  // GET /api/auth/me - Get current user profile
  static async getProfile(req, res) {
    try {
      const user = await User.findById(req.user.userId).select('-password');
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'User not found'
        });
      }

      res.status(200).json({
        success: true,
        data: {
          user: user.toSafeObject()
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch profile',
        message: error.message
      });
    }
  }

  // POST /api/auth/logout - Logout user (client-side token removal)
  static async logout(req, res) {
    try {
      // Since we're using stateless JWT tokens, logout is handled client-side
      // by removing the token from storage
      res.status(200).json({
        success: true,
        message: 'Logout successful'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to logout',
        message: error.message
      });
    }
  }
}

module.exports = AuthController;
