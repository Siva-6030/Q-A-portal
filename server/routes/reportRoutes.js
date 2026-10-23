const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/', authMiddleware, ctrl.createReport);

module.exports = router;
