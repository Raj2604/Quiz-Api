const Quiz = require('../models/Quiz');
const Question = require('../models/Question');

class SubmissionController {
  // POST /api/submissions - Submit quiz answers and get score
  static async submitAnswers(req, res) {
    try {
      const { quizId, submissions } = req.body;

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

      if (!submissions || !Array.isArray(submissions)) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Submissions must be an array'
        });
      }

      if (submissions.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'At least one submission is required'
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

      // Validate each submission
      for (let i = 0; i < submissions.length; i++) {
        const submission = submissions[i];
        
        if (!submission.questionId) {
          return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: `Submission ${i + 1} is missing questionId`
          });
        }

        // Validate ObjectId format for questionId
        if (!submission.questionId.match(/^[0-9a-fA-F]{24}$/)) {
          return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: `Submission ${i + 1} has invalid questionId format`
          });
        }

        if (!submission.selectedOptionId) {
          return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: `Submission ${i + 1} is missing selectedOptionId`
          });
        }

        // Validate ObjectId format for selectedOptionId
        if (!submission.selectedOptionId.match(/^[0-9a-fA-F]{24}$/)) {
          return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: `Submission ${i + 1} has invalid selectedOptionId format`
          });
        }
      }

      // Get all questions for the quiz with their options
      const questions = await Question.find({ quizId }).populate('options');
      
      if (questions.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Quiz has no questions'
        });
      }

      // Create a map of questions for quick lookup
      const questionMap = new Map();
      questions.forEach(question => {
        questionMap.set(question._id.toString(), question);
      });

      // Calculate score
      let score = 0;
      const submissionResults = [];

      for (const submission of submissions) {
        const question = questionMap.get(submission.questionId);
        
        if (!question) {
          return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: `Question ${submission.questionId} not found in this quiz`
          });
        }

        // Check if the selected option exists for this question
        const selectedOption = question.options.find(opt => 
          opt._id.toString() === submission.selectedOptionId
        );

        if (!selectedOption) {
          return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: `Option ${submission.selectedOptionId} not found for question ${submission.questionId}`
          });
        }

        // Check if the answer is correct
        const isCorrect = selectedOption.isCorrect;
        if (isCorrect) {
          score++;
        }

        submissionResults.push({
          questionId: submission.questionId,
          selectedOptionId: submission.selectedOptionId,
          isCorrect: isCorrect,
          questionText: question.text,
          selectedOptionText: selectedOption.text
        });
      }

      const total = questions.length;
      const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

      res.status(200).json({
        success: true,
        data: {
          score: score,
          total: total,
          percentage: percentage,
          quizId: quizId,
          submittedAt: new Date().toISOString(),
          submissions: submissionResults
        },
        message: 'Answers submitted successfully'
      });
    } catch (error) {
      console.error('Submission error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to submit answers',
        message: error.message
      });
    }
  }

  // GET /api/submissions/quiz/:quizId - Get quiz statistics (for quiz owners)
  static async getQuizStats(req, res) {
    try {
      const { quizId } = req.params;
      const userId = req.user.userId;

      // Validate ObjectId format
      if (!quizId.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Invalid quiz ID format'
        });
      }

      // Check if quiz exists and user owns it
      const quiz = await Quiz.findOne({ _id: quizId, createdBy: userId });
      if (!quiz) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'Quiz not found or you do not have permission to view its statistics'
        });
      }

      // Get quiz questions
      const questions = await Question.find({ quizId });
      
      res.status(200).json({
        success: true,
        data: {
          quizId: quizId,
          quizTitle: quiz.title,
          totalQuestions: questions.length,
          createdAt: quiz.createdAt,
          questionStats: questions.map(q => ({
            questionId: q._id,
            questionText: q.text,
            questionType: q.type,
            totalOptions: q.options.length
          }))
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to get quiz statistics',
        message: error.message
      });
    }
  }
}

module.exports = SubmissionController;
