const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/answerController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { aiLimiter } = require('../middleware/rateLimiter');
const requireVerified = require('../middleware/requireVerified');

router.post('/', authMiddleware, requireVerified, ctrl.createAnswer);
router.put('/:id', authMiddleware, ctrl.updateAnswer);
router.delete('/:id', authMiddleware, ctrl.deleteAnswer);
router.get('/:id/quality-score', authMiddleware, aiLimiter, ctrl.getQualityScore);
router.post('/:id/eli5', authMiddleware, aiLimiter, ctrl.explainLikeImFive);
router.post('/debate', authMiddleware, aiLimiter, ctrl.debateAnswers);

module.exports = router;
