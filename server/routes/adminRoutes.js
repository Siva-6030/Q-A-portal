const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const { authMiddleware, requireAdmin } = require('../middleware/authMiddleware');

router.use(authMiddleware, requireAdmin); // every route below requires admin

router.get('/reports', ctrl.getReports);
router.post('/reports/:id/resolve', ctrl.resolveReport);
router.put('/users/:id/ban', ctrl.banUser);
router.get('/analytics', ctrl.getAnalytics);

module.exports = router;
