const Vote = require('../models/Vote');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const reputationService = require('../services/reputationService');

const Model = { question: Question, answer: Answer };

// POST /api/votes  { targetType, targetId, value }  value: 1 | -1
// Voting again with the same value removes the vote (toggle behavior).
exports.castVote = async (req, res, next) => {
  try {
    const { targetType, targetId, value } = req.body;
    if (![1, -1].includes(value) || !Model[targetType]) {
      return res.status(400).json({ error: 'Invalid vote payload' });
    }

    const target = await Model[targetType].findById(targetId);
    if (!target) return res.status(404).json({ error: `${targetType} not found` });

    const existing = await Vote.findOne({ userId: req.user._id, targetId });

    let delta = 0;
    if (!existing) {
      await Vote.create({ userId: req.user._id, targetType, targetId, value });
      delta = value;
    } else if (existing.value === value) {
      await existing.deleteOne();
      delta = -value;
    } else {
      existing.value = value;
      await existing.save();
      delta = value * 2; // swinging from -1 to 1 (or vice versa) is a 2-point swing
    }

    target.voteScore += delta;
    await target.save();

    // Award reputation to the content owner on a net-positive upvote
    const ownerId = target.authorId;
    if (ownerId && delta > 0 && value === 1) {
      await reputationService.awardPoints(ownerId, 'upvoted', targetType, targetId);
    }

    res.json({ voteScore: target.voteScore });
  } catch (err) {
    next(err);
  }
};
