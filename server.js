const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const dbConnect = require('./database/database');
const authRoutes = require('./routes/authRoutes');
const quizRoutes = require('./routes/quizRoutes');
const questionRoutes = require('./routes/questionRoutes');
const submissionRoutes = require('./routes/submissionRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// CORS middleware
app.use(cors());

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/submissions', submissionRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      message: err.message
    });
  }
  
  if (err.name === 'NotFoundError') {
    return res.status(404).json({
      error: 'Not Found',
      message: err.message
    });
  }
  
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'Something went wrong'
  });
});

// Start server
const startServer = async () => {
  try {
    // Connect to MongoDB
    await dbConnect();
    
    app.listen(PORT, () => {
      console.log(`🚀 Quiz API server is running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`📚 API Documentation:`);
      console.log(`   POST   /api/auth/register - Register a new user`);
      console.log(`   POST   /api/auth/login - Login user`);
      console.log(`   GET    /api/auth/me - Get current user profile`);
      console.log(`   POST   /api/quizzes - Create a new quiz (requires auth)`);
      console.log(`   GET    /api/quizzes/my - Get user's own quizzes (requires auth)`);
      console.log(`   GET    /api/quizzes/:id - Get quiz details (public)`);
      console.log(`   DELETE /api/quizzes/:id - Delete quiz (requires auth)`);
      console.log(`   POST   /api/questions - Add questions to a quiz (requires auth)`);
      console.log(`   GET    /api/questions/quiz/:quizId - Get quiz questions (public)`);
      console.log(`   GET    /api/questions/:id - Get specific question`);
      console.log(`   DELETE /api/questions/:id - Delete question (requires auth)`);
      console.log(`   POST   /api/submissions - Submit quiz answers and get score (public)`);
      console.log(`   GET    /api/submissions/quiz/:quizId - Get quiz statistics (requires auth)`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
