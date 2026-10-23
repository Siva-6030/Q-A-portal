const express = require('express');
const router = express.Router();

router.use('/questions', require('./questionRoutes'));
router.use('/answers', require('./answerRoutes'));
router.use('/comments', require('./commentRoutes'));
router.use('/votes', require('./voteRoutes'));
router.use('/bookmarks', require('./bookmarkRoutes'));
router.use('/notifications', require('./notificationRoutes'));
router.use('/categories', require('./categoryRoutes'));
router.use('/search', require('./searchRoutes'));
router.use('/reports', require('./reportRoutes'));
router.use('/admin', require('./adminRoutes'));
router.use('/users', require('./userRoutes'));

module.exports = router;
