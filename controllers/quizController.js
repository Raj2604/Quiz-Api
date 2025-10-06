const Quiz = require('../models/Quiz');
const Question = require('../models/Question');

class QuizController {
  // POST /api/quizzes - Create a new quiz (requires authentication)
  static async createQuiz(req, res) {
    try {
      const { title } = req.body;
      const userId = req.user.userId;

      // Validation
      if (!title || title.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Quiz title is required'
        });
      }

      if (title.length > 200) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Quiz title must be 200 characters or less'
        });
      }

      // Create new quiz
      const quiz = new Quiz({
        title: title.trim(),
        createdBy: userId
      });

      await quiz.save();
      
      res.status(201).json({
        success: true,
        data: {
          quizId: quiz._id,
          title: quiz.title,
          createdAt: quiz.createdAt
        },
        message: 'Quiz created successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to create quiz',
        message: error.message
      });
    }
  }

  // GET /api/quizzes/my - Get user's own quizzes (requires authentication)
  static async getMyQuizzes(req, res) {
    try {
      const userId = req.user.userId;
      const quizzes = await Quiz.getQuizzesByUser(userId);
      
      res.status(200).json({
        success: true,
        data: quizzes.map(quiz => ({
          quizId: quiz._id,
          title: quiz.title,
          createdAt: quiz.createdAt,
          questionCount: quiz.questions.length
        })),
        count: quizzes.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch quizzes',
        message: error.message
      });
    }
  }

  // GET /api/quizzes/:id - Get quiz details (public access)
  static async getQuiz(req, res) {
    try {
      const { id } = req.params;
      
      // Validate ObjectId format
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Invalid quiz ID format'
        });
      }

      const quiz = await Quiz.findById(id).populate('questions');
      
      if (!quiz) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'Quiz not found'
        });
      }

      // Get questions without correct answers for public access
      const questionsWithoutAnswers = await quiz.getQuestionsWithoutAnswers();

      res.status(200).json({
        success: true,
        data: {
          quizId: quiz._id,
          title: quiz.title,
          createdAt: quiz.createdAt,
          questionCount: quiz.questions.length,
          questions: questionsWithoutAnswers
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch quiz',
        message: error.message
      });
    }
  }

  // DELETE /api/quizzes/:id - Delete quiz (requires authentication and ownership)
  static async deleteQuiz(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      // Validate ObjectId format
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Invalid quiz ID format'
        });
      }

      const quiz = await Quiz.findOne({ _id: id, createdBy: userId });
      
      if (!quiz) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'Quiz not found or you do not have permission to delete it'
        });
      }

      // Delete all questions associated with this quiz
      await Question.deleteMany({ quizId: id });

      // Delete the quiz
      await Quiz.findByIdAndDelete(id);

      res.status(200).json({
        success: true,
        message: 'Quiz deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to delete quiz',
        message: error.message
      });
    }
  }
}

module.exports = QuizController;
