const Question = require('../models/Question');
const aiService = require('../services/aiService');

// GET /api/search?q=&category=&tag=&difficulty=
exports.search = async (req, res, next) => {
  try {
    const { q, category, tag, difficulty } = req.query;
    const filter = {};
    if (q) filter.$text = { $search: q };
    if (category) filter.category = category;
    if (tag) filter.tags = tag;
    if (difficulty) filter.difficulty = difficulty;

    const questions = await Question.find(filter, q ? { score: { $meta: 'textScore' } } : {})
      .sort(q ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
      .limit(30)
      .populate('authorId', 'name avatar')
      .populate('category', 'name slug');

    res.json({ questions, count: questions.length });
  } catch (err) {
    next(err);
  }
};

// GET /api/search/recommendations  — questions to answer, based on user's followed categories
exports.getRecommendations = async (req, res, next) => {
  try {
    const followedCategories = req.user.categoriesFollowed;
    const questions = await Question.find({
      category: { $in: followedCategories },
      status: { $ne: 'closed' },
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('authorId', 'name avatar');

    res.json({ questions });
  } catch (err) {
    next(err);
  }
};
