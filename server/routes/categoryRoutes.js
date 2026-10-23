const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/categoryController');
const { authMiddleware, requireAdmin } = require('../middleware/authMiddleware');

router.get('/', ctrl.getCategories);
router.post('/', authMiddleware, requireAdmin, ctrl.createCategory);
router.post('/:id/follow', authMiddleware, ctrl.toggleFollow);

module.exports = router;
