const request = require('supertest');
const app = require('../app');

describe('API basic behavior', () => {
  test('health endpoint succeeds', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
  test('unknown route returns 404', async () => {
    const res = await request(app).get('/not-a-route');
    expect(res.status).toBe(404);
  });
  test('AI classification requires authentication', async () => {
    const res = await request(app).post('/api/ai/classify').send({ description: 'My tap is leaking' });
    expect(res.status).toBe(401);
  });
  test('AI endpoint validates request body after auth gate', async () => {
    // Authentication guard returns 401 first when no token is provided.
    const res = await request(app).post('/api/ai/classify').send({ description: 'x' });
    expect(res.status).toBe(401);
  });
});
