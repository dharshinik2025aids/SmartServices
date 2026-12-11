jest.mock('axios');
const axios = require('axios');
const { classifyRequest } = require('../services/aiService');

describe('AI classification service', () => {
  beforeEach(() => { process.env.LLM_API_KEY = 'test-key'; process.env.LLM_API_URL = 'https://example.test'; axios.post.mockReset(); });
  test('returns a validated classification for a successful provider response', async () => {
    axios.post.mockResolvedValue({ data: { choices: [{ message: { content: JSON.stringify({ category: 'Plumbing', issue: 'Leak', suggestedService: 'Pipe repair', priority: 'Medium' }) } }] } });
    await expect(classifyRequest('Sink is leaking')).resolves.toEqual({ category: 'Plumbing', issue: 'Leak', suggestedService: 'Pipe repair', priority: 'Medium' });
  });
  test('maps unsupported category to Other', async () => {
    axios.post.mockResolvedValue({ data: { choices: [{ message: { content: JSON.stringify({ category: 'Unsupported', issue: 'x', suggestedService: 'x', priority: 'Urgent' }) } }] } });
    await expect(classifyRequest('Something is wrong')).resolves.toMatchObject({ category: 'Other', priority: 'Medium' });
  });
  test('handles provider failure', async () => {
    axios.post.mockRejectedValue(new Error('provider down'));
    await expect(classifyRequest('AC not cooling')).rejects.toThrow('provider down');
  });
});
