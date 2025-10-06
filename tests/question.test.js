const request = require('supertest');
const app = require('../server');

describe('Question API', () => {
  let quizId;

  beforeEach(async () => {
    // Create a quiz for testing
    const response = await request(app)
      .post('/api/quizzes')
      .send({ title: 'Test Quiz for Questions' });
    
    quizId = response.body.data.id;
  });

  describe('POST /api/questions', () => {
    it('should add a multiple choice question to a quiz', async () => {
      const questionData = {
        quizId,
        text: 'What is 2 + 2?',
        type: 'multiple_choice',
        options: [
          { text: '3', isCorrect: false },
          { text: '4', isCorrect: true },
          { text: '5', isCorrect: false }
        ]
      };

      const response = await request(app)
        .post('/api/questions')
        .send(questionData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.text).toBe(questionData.text);
      expect(response.body.data.type).toBe(questionData.type);
      expect(response.body.data.optionCount).toBe(3);
    });

    it('should add a single choice question to a quiz', async () => {
      const questionData = {
        quizId,
        text: 'What is the capital of France?',
        type: 'single_choice',
        options: [
          { text: 'London', isCorrect: false },
          { text: 'Paris', isCorrect: true },
          { text: 'Berlin', isCorrect: false }
        ]
      };

      const response = await request(app)
        .post('/api/questions')
        .send(questionData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.type).toBe('single_choice');
    });

    it('should add a text question to a quiz', async () => {
      const questionData = {
        quizId,
        text: 'Explain what JavaScript is.',
        type: 'text',
        options: [
          { text: 'JavaScript is a programming language', isCorrect: true }
        ]
      };

      const response = await request(app)
        .post('/api/questions')
        .send(questionData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.type).toBe('text');
    });

    it('should return 400 for missing quizId', async () => {
      const questionData = {
        text: 'Test question',
        type: 'multiple_choice',
        options: [
          { text: 'Option 1', isCorrect: true }
        ]
      };

      const response = await request(app)
        .post('/api/questions')
        .send(questionData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 for missing question text', async () => {
      const questionData = {
        quizId,
        type: 'multiple_choice',
        options: [
          { text: 'Option 1', isCorrect: true }
        ]
      };

      const response = await request(app)
        .post('/api/questions')
        .send(questionData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 for invalid question type', async () => {
      const questionData = {
        quizId,
        text: 'Test question',
        type: 'invalid_type',
        options: [
          { text: 'Option 1', isCorrect: true }
        ]
      };

      const response = await request(app)
        .post('/api/questions')
        .send(questionData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 for multiple choice without enough options', async () => {
      const questionData = {
        quizId,
        text: 'Test question',
        type: 'multiple_choice',
        options: [
          { text: 'Option 1', isCorrect: true }
        ]
      };

      const response = await request(app)
        .post('/api/questions')
        .send(questionData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 404 for non-existent quiz', async () => {
      const questionData = {
        quizId: 99999,
        text: 'Test question',
        type: 'multiple_choice',
        options: [
          { text: 'Option 1', isCorrect: true },
          { text: 'Option 2', isCorrect: false }
        ]
      };

      const response = await request(app)
        .post('/api/questions')
        .send(questionData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Not Found');
    });
  });

  describe('GET /api/questions/quiz/:quizId', () => {
    it('should return quiz questions without answers', async () => {
      // First add a question
      const questionData = {
        quizId,
        text: 'What is 2 + 2?',
        type: 'multiple_choice',
        options: [
          { text: '3', isCorrect: false },
          { text: '4', isCorrect: true },
          { text: '5', isCorrect: false }
        ]
      };

      await request(app)
        .post('/api/questions')
        .send(questionData);

      // Then get the questions
      const response = await request(app)
        .get(`/api/questions/quiz/${quizId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBeGreaterThan(0);
      
      // Check that answers are not included
      const question = response.body.data[0];
      expect(question.options).toBeDefined();
      question.options.forEach(option => {
        expect(option.isCorrect).toBeUndefined();
      });
    });

    it('should return 404 for non-existent quiz', async () => {
      const response = await request(app)
        .get('/api/questions/quiz/99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Not Found');
    });
  });
});
