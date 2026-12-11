const { classifyRequest } = require('../services/aiService');
async function classify(req, res, next) {
  const description = req.body.description;
  if (typeof description !== 'string' || description.trim().length < 5 || description.length > 1000) {
    return res.status(400).json({ message: 'Description must be 5–1000 characters' });
  }
  try {
    const result = await classifyRequest(description.trim());
    res.json(result);
  } catch (err) {
    // AI unavailable: user may select service manually. Do not leak provider secrets.
    res.status(err.status || 503).json({ message: 'AI recommendation is temporarily unavailable. Please choose a service manually.' });
  }
}
module.exports = { classify };
