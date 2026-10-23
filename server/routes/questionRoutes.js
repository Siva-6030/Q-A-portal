const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/questionController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { aiLimiter } = require('../middleware/rateLimiter');
const requireVerified = require('../middleware/requireVerified');

router.get('/', ctrl.getQuestions);
router.get('/:id', ctrl.getQuestionById);
router.post('/check-duplicates', authMiddleware, aiLimiter, ctrl.checkDuplicates);
router.post('/', authMiddleware, requireVerified, aiLimiter, ctrl.createQuestion); // AI tagging call on create
router.put('/:id', authMiddleware, ctrl.updateQuestion);
router.delete('/:id', authMiddleware, ctrl.deleteQuestion);
router.post('/:id/accept-answer/:answerId', authMiddleware, ctrl.acceptAnswer);

module.exports = router;
