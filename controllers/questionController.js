const Question = require('../models/Question');
const Quiz = require('../models/Quiz');

class QuestionController {
  // POST /api/questions - Add questions to a quiz (requires authentication)
  static async addQuestion(req, res) {
    try {
      const { quizId, text, type, options, correctOption } = req.body;
      const userId = req.user.userId;

      // Validation
      if (!quizId) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Quiz ID is required'
        });
      }

      // Validate ObjectId format
      if (!quizId.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Invalid quiz ID format'
        });
      }

      if (!text || text.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Question text is required'
        });
      }

      if (!type) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Question type is required'
        });
      }

      const validTypes = ['multiple_choice', 'single_choice', 'text'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: `Question type must be one of: ${validTypes.join(', ')}`
        });
      }

      // Check if quiz exists and user owns it
      const quiz = await Quiz.findOne({ _id: quizId, createdBy: userId });
      if (!quiz) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'Quiz not found or you do not have permission to add questions to it'
        });
      }

      // Prepare options based on question type
      let questionOptions = [];
      
      if (type === 'multiple_choice' || type === 'single_choice') {
        if (!options || !Array.isArray(options) || options.length < 2) {
          return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: 'Multiple choice and single choice questions must have at least 2 options'
          });
        }

        if (options.length > 6) {
          return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: 'Questions cannot have more than 6 options'
          });
        }

        // Process options and mark correct ones
        questionOptions = options.map((optionText, index) => ({
          text: optionText.trim(),
          isCorrect: correctOption !== undefined ? correctOption === index : false
        }));

        // Validate that at least one option is marked as correct
        const correctOptions = questionOptions.filter(opt => opt.isCorrect);
        if (correctOptions.length === 0) {
          return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: 'At least one option must be marked as correct'
          });
        }

        // For single choice, only one option should be correct
        if (type === 'single_choice' && correctOptions.length > 1) {
          return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: 'Single choice questions can only have one correct answer'
          });
        }
      } else if (type === 'text') {
        // For text questions, store correct answer if provided
        if (correctOption !== undefined && correctOption !== null && correctOption.trim() !== '') {
          if (correctOption.length > 300) {
            return res.status(400).json({
              success: false,
              error: 'Validation Error',
              message: 'Text answer must be 300 characters or less'
            });
          }
          questionOptions = [{
            text: correctOption.trim(),
            isCorrect: true
          }];
        }
      }

      // Create new question
      const question = new Question({
        text: text.trim(),
        type,
        options: questionOptions,
        quizId,
        createdBy: userId
      });

      await question.save();

      // Add question to quiz
      await quiz.addQuestion(question._id);
      
      res.status(201).json({
        success: true,
        data: {
          questionId: question._id,
          text: question.text,
          type: question.type,
          optionCount: question.options.length,
          quizId: quizId
        },
        message: 'Question added successfully'
      });
    } catch (error) {
      if (error.message.includes('Validation failed')) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        error: 'Failed to add question',
        message: error.message
      });
    }
  }

  // GET /api/questions/quiz/:quizId - Get quiz questions (without answers)
  static async getQuizQuestions(req, res) {
    try {
      const { quizId } = req.params;
      
      // Validate ObjectId format
      if (!quizId.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Invalid quiz ID format'
        });
      }

      // Check if quiz exists
      const quiz = await Quiz.findById(quizId);
      if (!quiz) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'Quiz not found'
        });
      }

      const questions = await Question.getQuestionsByQuiz(quizId);
      const publicQuestions = questions.map(question => question.getPublicQuestion());
      
      res.status(200).json({
        success: true,
        data: publicQuestions,
        count: publicQuestions.length,
        quizId: quizId
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch quiz questions',
        message: error.message
      });
    }
  }

  // GET /api/questions/:id - Get a specific question (with answers for quiz owner)
  static async getQuestion(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId; // Optional authentication
      
      // Validate ObjectId format
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Invalid question ID format'
        });
      }

      const question = await Question.findById(id);
      if (!question) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'Question not found'
        });
      }

      // Check if user is the owner of the quiz this question belongs to
      const quiz = await Quiz.findById(question.quizId);
      const isOwner = userId && quiz && quiz.createdBy.toString() === userId;

      let questionData;
      if (isOwner) {
        // Return full question with correct answers for owner
        questionData = {
          questionId: question._id,
          text: question.text,
          type: question.type,
          options: question.options.map(option => ({
            id: option._id,
            text: option.text,
            isCorrect: option.isCorrect
          }))
        };
      } else {
        // Return question without correct answers for public access
        questionData = question.getPublicQuestion();
      }

      res.status(200).json({
        success: true,
        data: questionData
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch question',
        message: error.message
      });
    }
  }

  // DELETE /api/questions/:id - Delete a question (requires authentication and ownership)
  static async deleteQuestion(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      // Validate ObjectId format
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Invalid question ID format'
        });
      }

      const question = await Question.findOne({ _id: id, createdBy: userId });
      if (!question) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'Question not found or you do not have permission to delete it'
        });
      }

      // Remove question from quiz
      await Quiz.findByIdAndUpdate(
        question.quizId,
        { $pull: { questions: question._id } }
      );

      // Delete the question
      await Question.findByIdAndDelete(id);

      res.status(200).json({
        success: true,
        message: 'Question deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to delete question',
        message: error.message
      });
    }
  }
}

module.exports = QuestionController;
