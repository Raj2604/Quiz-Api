const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class AuthService {
  constructor() {
    this.secretKey = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
    this.tokenExpiry = '24h';
  }

  // Generate JWT token
  generateToken(userId, email) {
    return jwt.sign(
      { 
        userId, 
        email 
      },
      this.secretKey,
      { 
        expiresIn: this.tokenExpiry 
      }
    );
  }

  // Verify JWT token
  verifyToken(token) {
    try {
      return jwt.verify(token, this.secretKey);
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  // Hash password
  async hashPassword(password) {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  // Compare password
  async comparePassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  }

  // Validate email format
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validate password strength
  validatePassword(password) {
    if (!password || password.length < 6) {
      return { valid: false, message: 'Password must be at least 6 characters long' };
    }
    return { valid: true };
  }

  // Extract token from Authorization header
  extractTokenFromHeader(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('Authorization header must start with Bearer ');
    }
    return authHeader.substring(7);
  }

  // Middleware to authenticate requests
  authenticateToken(req, res, next) {
    try {
      const authHeader = req.headers['authorization'];
      const token = this.extractTokenFromHeader(authHeader);
      const decoded = this.verifyToken(token);
      
      req.user = {
        userId: decoded.userId,
        email: decoded.email
      };
      
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: 'Authentication failed',
        message: error.message
      });
    }
  }
}

module.exports = new AuthService();
