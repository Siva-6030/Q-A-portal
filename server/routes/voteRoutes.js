const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/voteController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/', authMiddleware, ctrl.castVote);

module.exports = router;
