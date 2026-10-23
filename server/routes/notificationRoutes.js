const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/notificationController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, ctrl.getNotifications);
router.put('/:id/read', authMiddleware, ctrl.markAsRead);
router.put('/read-all', authMiddleware, ctrl.markAllAsRead);

module.exports = router;
