const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/commentController');
const { authMiddleware } = require('../middleware/authMiddleware');
const requireVerified = require('../middleware/requireVerified');

router.get('/', ctrl.getComments);
router.post('/', authMiddleware, requireVerified, ctrl.createComment);
router.delete('/:id', authMiddleware, ctrl.deleteComment);

module.exports = router;
