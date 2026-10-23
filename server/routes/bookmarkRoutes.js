const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/bookmarkController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, ctrl.getBookmarks);
router.post('/', authMiddleware, ctrl.toggleBookmark);

module.exports = router;
