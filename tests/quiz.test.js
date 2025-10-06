const request = require('supertest');
const app = require('../server');

describe('Quiz API', () => {
  describe('GET /api/quizzes', () => {
    it('should return all quizzes', async () => {
      const response = await request(app)
        .get('/api/quizzes')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.count).toBeGreaterThanOrEqual(0);
    });
  });

  describe('POST /api/quizzes', () => {
    it('should create a new quiz', async () => {
      const quizData = {
        title: 'Test Quiz'
      };

      const response = await request(app)
        .post('/api/quizzes')
        .send(quizData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(quizData.title);
      expect(response.body.data.id).toBeDefined();
      expect(response.body.data.createdAt).toBeDefined();
    });

    it('should return 400 for missing title', async () => {
      const response = await request(app)
        .post('/api/quizzes')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 for empty title', async () => {
      const response = await request(app)
        .post('/api/quizzes')
        .send({ title: '' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 for title too long', async () => {
      const longTitle = 'a'.repeat(201);
      const response = await request(app)
        .post('/api/quizzes')
        .send({ title: longTitle })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation Error');
    });
  });

  describe('GET /api/quizzes/:id', () => {
    it('should return a specific quiz', async () => {
      // First create a quiz
      const createResponse = await request(app)
        .post('/api/quizzes')
        .send({ title: 'Test Quiz for Get' })
        .expect(201);

      const quizId = createResponse.body.data.id;

      // Then get it
      const response = await request(app)
        .get(`/api/quizzes/${quizId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(quizId);
      expect(response.body.data.title).toBe('Test Quiz for Get');
    });

    it('should return 404 for non-existent quiz', async () => {
      const response = await request(app)
        .get('/api/quizzes/99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Not Found');
    });
  });
});
