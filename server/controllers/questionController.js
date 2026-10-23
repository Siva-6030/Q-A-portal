const Question = require('../models/Question');
const Answer = require('../models/Answer');
const Category = require('../models/Category');
const aiService = require('../services/aiService');
const reputationService = require('../services/reputationService');
const { scheduleRace } = require('../services/aiRaceScheduler');

// GET /api/questions?page=&limit=&category=&tag=&sort=
exports.getQuestions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, tag, sort = 'newest' } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (tag) filter.tags = tag;

    const sortMap = { newest: { createdAt: -1 }, votes: { voteScore: -1 }, unanswered: { answerCount: 1 } };

    const questions = await Question.find(filter)
      .sort(sortMap[sort] || sortMap.newest)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('authorId', 'name avatar reputation')
      .populate('category', 'name slug');

    const total = await Question.countDocuments(filter);
    res.json({ questions, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

// GET /api/questions/:id
exports.getQuestionById = async (req, res, next) => {
  try {
    const question = await Question.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1 } },
      { new: true }
    )
      .populate('authorId', 'name avatar reputation')
      .populate('category', 'name slug');

    if (!question) return res.status(404).json({ error: 'Question not found' });

    const answers = await Answer.find({ questionId: question._id })
      .sort({ isAccepted: -1, voteScore: -1 })
      .populate('authorId', 'name avatar reputation');

    res.json({ question, answers });
  } catch (err) {
    next(err);
  }
};

// POST /api/questions/check-duplicates  (called before final submit)
exports.checkDuplicates = async (req, res, next) => {
  try {
    const { title } = req.body;
    if (!title || title.length < 10) return res.json({ duplicates: [] });

    // Cheap pre-filter with Mongo text search, then let AI judge true similarity.
    const candidates = await Question.find(
      { $text: { $search: title } },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(8)
      .select('title _id');

    const duplicates = await aiService.findDuplicates(title, candidates);
    res.json({ duplicates });
  } catch (err) {
    next(err);
  }
};

// POST /api/questions
exports.createQuestion = async (req, res, next) => {
  try {
    const { title, body, categorySlug } = req.body;
    if (!title || !body) return res.status(400).json({ error: 'Title and body are required' });

    let category = null;
    if (categorySlug) {
      category = await Category.findOne({ slug: categorySlug });
      if (category) await Category.updateOne({ _id: category._id }, { $inc: { questionCount: 1 } });
    }

    // AI auto-tagging + difficulty (one combined call per the trimmed feature set)
    const { tags, difficulty } = await aiService.generateTagsAndDifficulty({ title, body });

    const raceSeconds = parseInt(process.env.AI_RACE_SECONDS, 10) || 60;
    const question = await Question.create({
      title,
      body,
      authorId: req.user._id,
      category: category?._id,
      tags,
      difficulty,
      aiRaceDeadline: new Date(Date.now() + raceSeconds * 1000),
    });

    scheduleRace(question._id);
    await reputationService.awardPoints(req.user._id, 'asked_question', 'question', question._id);

    res.status(201).json({ question });
  } catch (err) {
    next(err);
  }
};

// PUT /api/questions/:id  (author only)
exports.updateQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ error: 'Question not found' });
    if (String(question.authorId) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Not authorized to edit this question' });
    }

    const { title, body } = req.body;
    if (title) question.title = title;
    if (body) question.body = body;
    await question.save();

    res.json({ question });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/questions/:id  (author or admin)
exports.deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ error: 'Question not found' });
    if (String(question.authorId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this question' });
    }

    await Answer.deleteMany({ questionId: question._id });
    await question.deleteOne();

    res.json({ message: 'Question deleted' });
  } catch (err) {
    next(err);
  }
};

// POST /api/questions/:id/accept-answer/:answerId
exports.acceptAnswer = async (req, res, next) => {
  try {
    const { id, answerId } = req.params;
    const question = await Question.findById(id);
    if (!question) return res.status(404).json({ error: 'Question not found' });
    if (String(question.authorId) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the question author can accept an answer' });
    }

    const answer = await Answer.findById(answerId);
    if (!answer || String(answer.questionId) !== String(id)) {
      return res.status(404).json({ error: 'Answer not found for this question' });
    }

    // Un-accept any previously accepted answer on this question
    await Answer.updateMany({ questionId: id, isAccepted: true }, { isAccepted: false });

    answer.isAccepted = true;
    await answer.save();

    question.acceptedAnswerId = answer._id;
    question.status = 'answered';
    // Cancel a still-pending AI race — a human answer was accepted in time.
    question.aiRaceResolved = true;
    await question.save();

    if (answer.authorId) {
      await reputationService.awardPoints(answer.authorId, 'answer_accepted', 'answer', answer._id);
    }

    res.json({ answer });
  } catch (err) {
    next(err);
  }
};
