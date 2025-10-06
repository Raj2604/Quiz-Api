const Database = require('../database/database');

describe('Database', () => {
  let db;

  beforeEach(() => {
    // Create a fresh database instance for each test
    db = new (require('../database/database').constructor)();
  });

  describe('Quiz Operations', () => {
    it('should create a new quiz', () => {
      const quiz = db.createQuiz('Test Quiz');
      
      expect(quiz.id).toBeDefined();
      expect(quiz.title).toBe('Test Quiz');
      expect(quiz.questions).toEqual([]);
    });

    it('should get a quiz by id', () => {
      const quiz = db.createQuiz('Test Quiz');
      const retrievedQuiz = db.getQuiz(quiz.id);
      
      expect(retrievedQuiz).toBe(quiz);
    });

    it('should return undefined for non-existent quiz', () => {
      const quiz = db.getQuiz(99999);
      expect(quiz).toBeUndefined();
    });

    it('should get all quizzes', () => {
      const quiz1 = db.createQuiz('Quiz 1');
      const quiz2 = db.createQuiz('Quiz 2');
      
      const quizzes = db.getAllQuizzes();
      
      expect(quizzes).toHaveLength(2);
      expect(quizzes[0].title).toBe('Quiz 1');
      expect(quizzes[1].title).toBe('Quiz 2');
    });
  });

  describe('Question Operations', () => {
    let quizId;

    beforeEach(() => {
      const quiz = db.createQuiz('Test Quiz');
      quizId = quiz.id;
    });

    it('should create a question and add it to quiz', () => {
      const questionData = {
        text: 'What is 2 + 2?',
        type: 'multiple_choice',
        options: [
          { text: '3', isCorrect: false },
          { text: '4', isCorrect: true },
          { text: '5', isCorrect: false }
        ]
      };

      const question = db.createQuestion(quizId, questionData);
      
      expect(question.id).toBeDefined();
      expect(question.text).toBe(questionData.text);
      expect(question.type).toBe(questionData.type);
      expect(question.options).toHaveLength(3);
      
      const quiz = db.getQuiz(quizId);
      expect(quiz.questions).toHaveLength(1);
      expect(quiz.questions[0]).toBe(question);
    });

    it('should throw error for non-existent quiz', () => {
      const questionData = {
        text: 'Test question',
        type: 'multiple_choice',
        options: [
          { text: 'Option 1', isCorrect: true }
        ]
      };

      expect(() => {
        db.createQuestion(99999, questionData);
      }).toThrow('Quiz not found');
    });

    it('should throw error for invalid question data', () => {
      const questionData = {
        text: '', // Empty text should cause validation error
        type: 'multiple_choice',
        options: [
          { text: 'Option 1', isCorrect: true }
        ]
      };

      expect(() => {
        db.createQuestion(quizId, questionData);
      }).toThrow('Validation failed');
    });

    it('should get a question by id', () => {
      const questionData = {
        text: 'Test question',
        type: 'multiple_choice',
        options: [
          { text: 'Option 1', isCorrect: true },
          { text: 'Option 2', isCorrect: false }
        ]
      };

      const question = db.createQuestion(quizId, questionData);
      const retrievedQuestion = db.getQuestion(question.id);
      
      expect(retrievedQuestion).toBe(question);
    });

    it('should return undefined for non-existent question', () => {
      const question = db.getQuestion(99999);
      expect(question).toBeUndefined();
    });

    it('should get quiz questions without answers', () => {
      const questionData = {
        text: 'Test question',
        type: 'multiple_choice',
        options: [
          { text: 'Option 1', isCorrect: true },
          { text: 'Option 2', isCorrect: false }
        ]
      };

      db.createQuestion(quizId, questionData);
      const questions = db.getQuizQuestions(quizId);
      
      expect(questions).toHaveLength(1);
      expect(questions[0].text).toBe(questionData.text);
      expect(questions[0].options).toHaveLength(2);
      
      // Check that isCorrect is not included
      questions[0].options.forEach(option => {
        expect(option.isCorrect).toBeUndefined();
      });
    });

    it('should throw error for non-existent quiz when getting questions', () => {
      expect(() => {
        db.getQuizQuestions(99999);
      }).toThrow('Quiz not found');
    });
  });

  describe('Submission Operations', () => {
    let quizId;
    let questionId1, questionId2;

    beforeEach(() => {
      const quiz = db.createQuiz('Test Quiz');
      quizId = quiz.id;

      const question1Data = {
        text: 'What is 2 + 2?',
        type: 'multiple_choice',
        options: [
          { text: '3', isCorrect: false },
          { text: '4', isCorrect: true },
          { text: '5', isCorrect: false }
        ]
      };

      const question1 = db.createQuestion(quizId, question1Data);
      questionId1 = question1.id;

      const question2Data = {
        text: 'What is the capital of France?',
        type: 'single_choice',
        options: [
          { text: 'London', isCorrect: false },
          { text: 'Paris', isCorrect: true },
          { text: 'Berlin', isCorrect: false }
        ]
      };

      const question2 = db.createQuestion(quizId, question2Data);
      questionId2 = question2.id;
    });

    it('should calculate score correctly for all correct answers', () => {
      const submissions = [
        { questionId: questionId1, selectedOptionId: 2 }, // Correct
        { questionId: questionId2, selectedOptionId: 5 }  // Correct
      ];

      const result = db.submitAnswers(quizId, submissions);
      
      expect(result.score).toBe(2);
      expect(result.total).toBe(2);
      expect(result.percentage).toBe(100);
    });

    it('should calculate score correctly for all wrong answers', () => {
      const submissions = [
        { questionId: questionId1, selectedOptionId: 1 }, // Wrong
        { questionId: questionId2, selectedOptionId: 3 }  // Wrong
      ];

      const result = db.submitAnswers(quizId, submissions);
      
      expect(result.score).toBe(0);
      expect(result.total).toBe(2);
      expect(result.percentage).toBe(0);
    });

    it('should calculate score correctly for mixed answers', () => {
      const submissions = [
        { questionId: questionId1, selectedOptionId: 2 }, // Correct
        { questionId: questionId2, selectedOptionId: 3 }  // Wrong
      ];

      const result = db.submitAnswers(quizId, submissions);
      
      expect(result.score).toBe(1);
      expect(result.total).toBe(2);
      expect(result.percentage).toBe(50);
    });

    it('should throw error for non-existent quiz', () => {
      const submissions = [
        { questionId: questionId1, selectedOptionId: 2 }
      ];

      expect(() => {
        db.submitAnswers(99999, submissions);
      }).toThrow('Quiz not found');
    });

    it('should throw error for non-array submissions', () => {
      expect(() => {
        db.submitAnswers(quizId, 'not an array');
      }).toThrow('Submissions must be an array');
    });

    it('should throw error for empty submissions', () => {
      expect(() => {
        db.submitAnswers(quizId, []);
      }).toThrow('At least one submission is required');
    });

    it('should throw error for missing questionId in submission', () => {
      const submissions = [
        { selectedOptionId: 2 }
      ];

      expect(() => {
        db.submitAnswers(quizId, submissions);
      }).toThrow('Submission 1 must have questionId and selectedOptionId');
    });

    it('should throw error for missing selectedOptionId in submission', () => {
      const submissions = [
        { questionId: questionId1 }
      ];

      expect(() => {
        db.submitAnswers(quizId, submissions);
      }).toThrow('Submission 1 must have questionId and selectedOptionId');
    });

    it('should throw error for non-existent question', () => {
      const submissions = [
        { questionId: 99999, selectedOptionId: 2 }
      ];

      expect(() => {
        db.submitAnswers(quizId, submissions);
      }).toThrow('Question 99999 not found');
    });

    it('should throw error for non-existent option', () => {
      const submissions = [
        { questionId: questionId1, selectedOptionId: 99999 }
      ];

      expect(() => {
        db.submitAnswers(quizId, submissions);
      }).toThrow('Option 99999 not found for question');
    });
  });
});
