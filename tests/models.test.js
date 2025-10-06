const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Option = require('../models/Option');

describe('Models', () => {
  describe('Quiz Model', () => {
    let quiz;

    beforeEach(() => {
      quiz = new Quiz(1, 'Test Quiz');
    });

    it('should create a quiz with correct properties', () => {
      expect(quiz.id).toBe(1);
      expect(quiz.title).toBe('Test Quiz');
      expect(quiz.questions).toEqual([]);
      expect(quiz.createdAt).toBeInstanceOf(Date);
    });

    it('should add questions to quiz', () => {
      const question = new Question(1, 'Test question');
      quiz.addQuestion(question);
      
      expect(quiz.questions).toHaveLength(1);
      expect(quiz.questions[0]).toBe(question);
    });

    it('should return questions without answers', () => {
      const question = new Question(1, 'Test question', 'multiple_choice');
      const option1 = new Option(1, 'Option 1', false);
      const option2 = new Option(2, 'Option 2', true);
      question.addOption(option1);
      question.addOption(option2);
      
      quiz.addQuestion(question);
      const questionsWithoutAnswers = quiz.getQuestionsWithoutAnswers();
      
      expect(questionsWithoutAnswers).toHaveLength(1);
      expect(questionsWithoutAnswers[0].options).toHaveLength(2);
      questionsWithoutAnswers[0].options.forEach(option => {
        expect(option.isCorrect).toBeUndefined();
      });
    });

    it('should calculate score correctly', () => {
      const question1 = new Question(1, 'Question 1', 'multiple_choice');
      const question2 = new Question(2, 'Question 2', 'multiple_choice');
      
      const option1 = new Option(1, 'Option 1', true);
      const option2 = new Option(2, 'Option 2', false);
      const option3 = new Option(3, 'Option 3', true);
      const option4 = new Option(4, 'Option 4', false);
      
      question1.addOption(option1);
      question1.addOption(option2);
      question2.addOption(option3);
      question2.addOption(option4);
      
      quiz.addQuestion(question1);
      quiz.addQuestion(question2);
      
      const submissions = [
        { questionId: 1, selectedOptionId: 1 }, // Correct
        { questionId: 2, selectedOptionId: 4 }  // Wrong
      ];
      
      const result = quiz.calculateScore(submissions);
      
      expect(result.score).toBe(1);
      expect(result.total).toBe(2);
      expect(result.percentage).toBe(50);
    });
  });

  describe('Question Model', () => {
    let question;

    beforeEach(() => {
      question = new Question(1, 'Test question', 'multiple_choice');
    });

    it('should create a question with correct properties', () => {
      expect(question.id).toBe(1);
      expect(question.text).toBe('Test question');
      expect(question.type).toBe('multiple_choice');
      expect(question.options).toEqual([]);
    });

    it('should add options to question', () => {
      const option = new Option(1, 'Test option', true);
      question.addOption(option);
      
      expect(question.options).toHaveLength(1);
      expect(question.options[0]).toBe(option);
    });

    it('should check if answer is correct', () => {
      const option1 = new Option(1, 'Option 1', false);
      const option2 = new Option(2, 'Option 2', true);
      question.addOption(option1);
      question.addOption(option2);
      
      expect(question.isCorrectAnswer(1)).toBe(false);
      expect(question.isCorrectAnswer(2)).toBe(true);
    });

    describe('Validation', () => {
      it('should validate multiple choice question correctly', () => {
        const question = new Question(1, 'Test question', 'multiple_choice');
        const option1 = new Option(1, 'Option 1', true);
        const option2 = new Option(2, 'Option 2', false);
        question.addOption(option1);
        question.addOption(option2);
        
        const errors = question.validate();
        expect(errors).toHaveLength(0);
      });

      it('should return error for missing question text', () => {
        const question = new Question(1, '', 'multiple_choice');
        const errors = question.validate();
        expect(errors).toContain('Question text is required');
      });

      it('should return error for question text too long', () => {
        const longText = 'a'.repeat(501);
        const question = new Question(1, longText, 'multiple_choice');
        const errors = question.validate();
        expect(errors).toContain('Question text must be 500 characters or less');
      });

      it('should return error for invalid question type', () => {
        const question = new Question(1, 'Test question', 'invalid_type');
        const errors = question.validate();
        expect(errors).toContain('Question type must be one of: multiple_choice, single_choice, text');
      });

      it('should return error for multiple choice without enough options', () => {
        const question = new Question(1, 'Test question', 'multiple_choice');
        const option1 = new Option(1, 'Option 1', true);
        question.addOption(option1);
        
        const errors = question.validate();
        expect(errors).toContain('Multiple choice and single choice questions must have at least 2 options');
      });

      it('should return error for no correct answers', () => {
        const question = new Question(1, 'Test question', 'multiple_choice');
        const option1 = new Option(1, 'Option 1', false);
        const option2 = new Option(2, 'Option 2', false);
        question.addOption(option1);
        question.addOption(option2);
        
        const errors = question.validate();
        expect(errors).toContain('At least one option must be marked as correct');
      });

      it('should return error for single choice with multiple correct answers', () => {
        const question = new Question(1, 'Test question', 'single_choice');
        const option1 = new Option(1, 'Option 1', true);
        const option2 = new Option(2, 'Option 2', true);
        question.addOption(option1);
        question.addOption(option2);
        
        const errors = question.validate();
        expect(errors).toContain('Single choice questions can only have one correct answer');
      });

      it('should validate text question correctly', () => {
        const question = new Question(1, 'Test question', 'text');
        const option1 = new Option(1, 'Correct answer', true);
        question.addOption(option1);
        
        const errors = question.validate();
        expect(errors).toHaveLength(0);
      });

      it('should return error for text answer too long', () => {
        const question = new Question(1, 'Test question', 'text');
        const longAnswer = 'a'.repeat(301);
        const option1 = new Option(1, longAnswer, true);
        question.addOption(option1);
        
        const errors = question.validate();
        expect(errors).toContain('Text answer 1 must be 300 characters or less');
      });
    });
  });

  describe('Option Model', () => {
    let option;

    beforeEach(() => {
      option = new Option(1, 'Test option', true);
    });

    it('should create an option with correct properties', () => {
      expect(option.id).toBe(1);
      expect(option.text).toBe('Test option');
      expect(option.isCorrect).toBe(true);
    });

    describe('Validation', () => {
      it('should validate correct option', () => {
        const errors = option.validate();
        expect(errors).toHaveLength(0);
      });

      it('should return error for missing option text', () => {
        const option = new Option(1, '', true);
        const errors = option.validate();
        expect(errors).toContain('Option text is required');
      });

      it('should return error for option text too long', () => {
        const longText = 'a'.repeat(201);
        const option = new Option(1, longText, true);
        const errors = option.validate();
        expect(errors).toContain('Option text must be 200 characters or less');
      });
    });
  });
});
