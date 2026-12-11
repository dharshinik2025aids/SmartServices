const router = require('express').Router();
const { classify } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');
const { rateLimit } = require('express-rate-limit');
const aiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many AI requests. Try again in a minute.' } });
router.post('/classify', protect, aiLimiter, classify);
module.exports = router;
