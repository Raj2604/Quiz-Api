const request = require('supertest');
const app = require('../server');

describe('Submission API', () => {
  let quizId;
  let questionId1, questionId2;

  beforeEach(async () => {
    // Create a quiz
    const quizResponse = await request(app)
      .post('/api/quizzes')
      .send({ title: 'Test Quiz for Submissions' });
    
    quizId = quizResponse.body.data.id;

    // Add questions
    const question1Data = {
      quizId,
      text: 'What is 2 + 2?',
      type: 'multiple_choice',
      options: [
        { text: '3', isCorrect: false },
        { text: '4', isCorrect: true },
        { text: '5', isCorrect: false }
      ]
    };

    const question1Response = await request(app)
      .post('/api/questions')
      .send(question1Data);
    
    questionId1 = question1Response.body.data.id;

    const question2Data = {
      quizId,
      text: 'What is the capital of France?',
      type: 'single_choice',
      options: [
        { text: 'London', isCorrect: false },
        { text: 'Paris', isCorrect: true },
        { text: 'Berlin', isCorrect: false }
      ]
    };

    const question2Response = await request(app)
      .post('/api/questions')
      .send(question2Data);
    
    questionId2 = question2Response.body.data.id;
  });

  describe('POST /api/submissions', () => {
    it('should submit correct answers and return perfect score', async () => {
      const submissions = [
        { questionId: questionId1, selectedOptionId: 2 }, // Correct answer for question 1
        { questionId: questionId2, selectedOptionId: 5 }  // Correct answer for question 2
      ];

      const response = await request(app)
        .post('/api/submissions')
        .send({ quizId, submissions })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.score).toBe(2);
      expect(response.body.data.total).toBe(2);
      expect(response.body.data.percentage).toBe(100);
    });

    it('should submit incorrect answers and return zero score', async () => {
      const submissions = [
        { questionId: questionId1, selectedOptionId: 1 }, // Wrong answer for question 1
        { questionId: questionId2, selectedOptionId: 3 }  // Wrong answer for question 2
      ];

      const response = await request(app)
        .post('/api/submissions')
        .send({ quizId, submissions })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.score).toBe(0);
      expect(response.body.data.total).toBe(2);
      expect(response.body.data.percentage).toBe(0);
    });

    it('should submit mixed answers and return partial score', async () => {
      const submissions = [
        { questionId: questionId1, selectedOptionId: 2 }, // Correct answer for question 1
        { questionId: questionId2, selectedOptionId: 3 }  // Wrong answer for question 2
      ];

      const response = await request(app)
        .post('/api/submissions')
        .send({ quizId, submissions })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.score).toBe(1);
      expect(response.body.data.total).toBe(2);
      expect(response.body.data.percentage).toBe(50);
    });

    it('should return 400 for missing quizId', async () => {
      const submissions = [
        { questionId: questionId1, selectedOptionId: 2 }
      ];

      const response = await request(app)
        .post('/api/submissions')
        .send({ submissions })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 for missing submissions', async () => {
      const response = await request(app)
        .post('/api/submissions')
        .send({ quizId })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 for empty submissions array', async () => {
      const response = await request(app)
        .post('/api/submissions')
        .send({ quizId, submissions: [] })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 for missing questionId in submission', async () => {
      const submissions = [
        { selectedOptionId: 2 }
      ];

      const response = await request(app)
        .post('/api/submissions')
        .send({ quizId, submissions })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 for missing selectedOptionId in submission', async () => {
      const submissions = [
        { questionId: questionId1 }
      ];

      const response = await request(app)
        .post('/api/submissions')
        .send({ quizId, submissions })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 404 for non-existent quiz', async () => {
      const submissions = [
        { questionId: questionId1, selectedOptionId: 2 }
      ];

      const response = await request(app)
        .post('/api/submissions')
        .send({ quizId: 99999, submissions })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Not Found');
    });

    it('should return 400 for non-existent question', async () => {
      const submissions = [
        { questionId: 99999, selectedOptionId: 2 }
      ];

      const response = await request(app)
        .post('/api/submissions')
        .send({ quizId, submissions })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 for non-existent option', async () => {
      const submissions = [
        { questionId: questionId1, selectedOptionId: 99999 }
      ];

      const response = await request(app)
        .post('/api/submissions')
        .send({ quizId, submissions })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });
  });
});
