const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
require('../models/Badge');
// GET /api/users/me
router.get('/me', authMiddleware, (req, res) => res.json({ user: req.user }));

// PUT /api/users/me  — edit profile
router.put('/me', authMiddleware, async (req, res, next) => {
  try {
    const { name, bio, avatar } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (avatar) user.avatar = avatar;
    await user.save();
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id/dashboard  — Smart Learning Dashboard
router.get('/:id/dashboard', async (req, res, next) => {
  try {
    const Question = require('../models/Question');
    const Answer = require('../models/Answer');

    const user = await User.findById(req.params.id).populate('badges').populate('categoriesFollowed', 'name');
    if (!user) return res.status(404).json({ error: 'User not found' });

    const [questionsAsked, answersGiven, acceptedAnswers, recentActivity] = await Promise.all([
      Question.countDocuments({ authorId: user._id }),
      Answer.countDocuments({ authorId: user._id }),
      Answer.countDocuments({ authorId: user._id, isAccepted: true }),
      ActivityLog.find({ userId: user._id }).sort({ createdAt: -1 }).limit(20),
    ]);

    res.json({
      user,
      stats: { questionsAsked, answersGiven, acceptedAnswers, reputation: user.reputation, streak: user.streak },
      recentActivity,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
