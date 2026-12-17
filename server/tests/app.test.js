import { expect } from 'chai';
import request from 'supertest';
import app from '../src/app.js';
import express from 'express';
import errorHandler from '../src/middleware/error.middleware.js';

describe('Notes App API', () => {

  // Health check test
  describe('GET /api/health', () => {
    it('should return server health status successfully', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).to.equal(200);
      expect(response.body.success).to.equal(true);
      expect(response.body.status).to.equal('OK');
    });
  });

  // Root endpoint test
  describe('GET /', () => {
    it('should return the welcome message', async () => {
      const response = await request(app).get('/');

      expect(response.status).to.equal(200);
      expect(response.text).to.equal('Welcome to Notes App Server!');
    });
  });

  // Unknown API route tests
  describe('Unknown API routes', () => {
    it('returns JSON 404 for an unknown GET API route', async () => {
      const response = await request(app).get('/api/unknown');

      expect(response.status).to.equal(404);
      expect(response.body).to.deep.equal({
        success: false,
        message: 'API endpoint not found'
      });
    });

    it('returns JSON 404 for an unknown POST API route', async () => {
      const response = await request(app).post('/api/unknown').send({});

      expect(response.status).to.equal(404);
      expect(response.body).to.deep.equal({
        success: false,
        message: 'API endpoint not found'
      });
    });
  });

  // Authentication protection tests
  describe('GET /api/auth/profile', () => {

    it('should reject requests without an authentication token', async () => {
      const response = await request(app).get('/api/auth/profile');

      expect(response.status).to.equal(401);
    });

    it('should reject requests with an invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).to.equal(401);
    });

  });

  // Notes authentication test
  describe('GET /api/notes', () => {
    it('should reject requests without an authentication token', async () => {
      const response = await request(app).get('/api/notes');

      expect(response.status).to.equal(401);
    });
  });

  // Global error handler test
describe('Global Error Handler', () => {
  const testApp = express();

  testApp.get('/test-error', (req, res, next) => {
    const error = new Error('Testing error handler');
    next(error);
  });

  testApp.use(errorHandler);

  it('should return 500 for an unexpected server error', async () => {
    const response = await request(testApp).get('/test-error');

    expect(response.status).to.equal(500);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal('Internal server error');
  });
});

});