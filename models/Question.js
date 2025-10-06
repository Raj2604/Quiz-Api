const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  type: {
    type: String,
    required: true,
    enum: ['multiple_choice', 'single_choice', 'text'],
    default: 'multiple_choice'
  },
  options: [{
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    isCorrect: {
      type: Boolean,
      default: false
    }
  }],
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for faster lookups
questionSchema.index({ quizId: 1 });
questionSchema.index({ createdBy: 1 });

// Pre-save validation
questionSchema.pre('save', function(next) {
  const errors = [];

  // Validate text
  if (!this.text || this.text.trim().length === 0) {
    errors.push('Question text is required');
  }

  if (this.text && this.text.length > 500) {
    errors.push('Question text must be 500 characters or less');
  }

  // Validate options based on type
  if (this.type === 'multiple_choice' || this.type === 'single_choice') {
    if (this.options.length < 2) {
      errors.push('Multiple choice and single choice questions must have at least 2 options');
    }

    if (this.options.length > 6) {
      errors.push('Questions cannot have more than 6 options');
    }

    // Check if at least one option is marked as correct
    const correctOptions = this.options.filter(opt => opt.isCorrect);
    if (correctOptions.length === 0) {
      errors.push('At least one option must be marked as correct');
    }

    // For single choice, only one option should be correct
    if (this.type === 'single_choice' && correctOptions.length > 1) {
      errors.push('Single choice questions can only have one correct answer');
    }

    // Validate each option
    this.options.forEach((option, index) => {
      if (!option.text || option.text.trim().length === 0) {
        errors.push(`Option ${index + 1} text is required`);
      }
      if (option.text && option.text.length > 200) {
        errors.push(`Option ${index + 1} text must be 200 characters or less`);
      }
    });
  }

  if (this.type === 'text') {
    // For text questions, validate correct answer if provided
    if (this.options.length > 0) {
      this.options.forEach((option, index) => {
        if (!option.text || option.text.trim().length === 0) {
          errors.push(`Text answer ${index + 1} is required`);
        }
        if (option.text && option.text.length > 300) {
          errors.push(`Text answer ${index + 1} must be 300 characters or less`);
        }
      });
    }
  }

  if (errors.length > 0) {
    return next(new Error(`Validation failed: ${errors.join(', ')}`));
  }

  next();
});

// Method to check if an option is correct
questionSchema.methods.isCorrectAnswer = function(optionId) {
  const option = this.options.id(optionId);
  return option ? option.isCorrect : false;
};

// Method to get question without correct answers (for public access)
questionSchema.methods.getPublicQuestion = function() {
  return {
    id: this._id,
    text: this.text,
    type: this.type,
    options: this.options.map(option => ({
      id: option._id,
      text: option.text
    }))
  };
};

// Static method to get questions by quiz
questionSchema.statics.getQuestionsByQuiz = function(quizId) {
  return this.find({ quizId })
    .select('text type options')
    .sort({ createdAt: 1 });
};

module.exports = mongoose.model('Question', questionSchema);
