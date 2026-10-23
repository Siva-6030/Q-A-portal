const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/searchController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/', ctrl.search);
router.get('/recommendations', authMiddleware, ctrl.getRecommendations);

module.exports = router;
