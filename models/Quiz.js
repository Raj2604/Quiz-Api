const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  questions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question'
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster lookups
quizSchema.index({ createdBy: 1 });
quizSchema.index({ createdAt: -1 });

// Virtual for question count
quizSchema.virtual('questionCount').get(function() {
  return this.questions.length;
});

// Method to add question to quiz
quizSchema.methods.addQuestion = function(questionId) {
  if (!this.questions.includes(questionId)) {
    this.questions.push(questionId);
  }
  return this.save();
};

// Method to get quiz without answers (for public access)
quizSchema.methods.getQuestionsWithoutAnswers = async function() {
  await this.populate({
    path: 'questions',
    select: 'text type options',
    populate: {
      path: 'options',
      select: 'text'
    }
  });

  return this.questions.map(question => ({
    id: question._id,
    text: question.text,
    type: question.type,
    options: question.options.map(option => ({
      id: option._id,
      text: option.text
    }))
  }));
};

// Method to calculate score
quizSchema.methods.calculateScore = async function(submissions) {
  await this.populate({
    path: 'questions',
    populate: {
      path: 'options'
    }
  });

  let score = 0;
  const questionMap = new Map(this.questions.map(q => [q._id.toString(), q]));

  for (const submission of submissions) {
    const question = questionMap.get(submission.questionId);
    if (question && question.isCorrectAnswer(submission.selectedOptionId)) {
      score++;
    }
  }

  return {
    score,
    total: this.questions.length,
    percentage: this.questions.length > 0 ? Math.round((score / this.questions.length) * 100) : 0
  };
};

// Static method to get quizzes by user
quizSchema.statics.getQuizzesByUser = function(userId) {
  return this.find({ createdBy: userId })
    .select('title createdAt questionCount')
    .populate('questions', '_id')
    .sort({ createdAt: -1 });
};

module.exports = mongoose.model('Quiz', quizSchema);
