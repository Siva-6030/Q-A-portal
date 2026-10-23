const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const notificationService = require('./notificationService');

// Simple, transparent point rules — tune freely.
const POINTS = {
  asked_question: 2,
  posted_answer: 5,
  answer_accepted: 15,
  posted_comment: 1,
  upvoted: 10, // awarded to content owner when their post is upvoted
};

const MILESTONES = [50, 100, 500, 1000];

async function awardPoints(userId, action, targetType, targetId) {
  const points = POINTS[action] || 0;
  if (points === 0) return;

  const user = await User.findById(userId);
  if (!user) return;

  const before = user.reputation;
  user.reputation += points;
  await user.save();

  await ActivityLog.create({ userId, action, targetType, targetId });

  const crossed = MILESTONES.find((m) => before < m && user.reputation >= m);
  if (crossed) {
    await notificationService.notify({
      userId,
      type: 'reputation_milestone',
      message: `You reached ${crossed} reputation points!`,
    });
  }
}

async function updateStreak(userId) {
  const user = await User.findById(userId);
  if (!user) return;

  const today = new Date().toDateString();
  const last = user.streak.lastActiveDate ? new Date(user.streak.lastActiveDate).toDateString() : null;

  if (last === today) return; // already counted today

  const yesterday = new Date(Date.now() - 86400000).toDateString();
  user.streak.count = last === yesterday ? user.streak.count + 1 : 1;
  user.streak.lastActiveDate = new Date();
  await user.save();
}

module.exports = { awardPoints, updateStreak };
