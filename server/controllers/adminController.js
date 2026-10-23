const Report = require('../models/Report');
const User = require('../models/User');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const Comment = require('../models/Comment');

// GET /api/admin/reports?status=pending
exports.getReports = async (req, res, next) => {
  try {
    const { status = 'pending' } = req.query;
    const reports = await Report.find({ status }).populate('reporterId', 'name email').sort({ createdAt: -1 });
    res.json({ reports });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/reports/:id/resolve  { action: 'delete_target' | 'dismiss' }
exports.resolveReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    const { action } = req.body;
    if (action === 'delete_target') {
      const ModelMap = { question: Question, answer: Answer, comment: Comment };
      const Model = ModelMap[report.targetType];
      if (Model) await Model.findByIdAndDelete(report.targetId);
    }

    report.status = 'reviewed';
    await report.save();
    res.json({ report });
  } catch (err) {
    next(err);
  }
};

// PUT /api/admin/users/:id/ban
exports.banUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isBanned: true }, { new: true });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/analytics  — basic platform stats
exports.getAnalytics = async (req, res, next) => {
  try {
    const [userCount, questionCount, answerCount, aiAnswerCount, pendingReports] = await Promise.all([
      User.countDocuments(),
      Question.countDocuments(),
      Answer.countDocuments(),
      Answer.countDocuments({ isAIGenerated: true }),
      Report.countDocuments({ status: 'pending' }),
    ]);
    res.json({ userCount, questionCount, answerCount, aiAnswerCount, pendingReports });
  } catch (err) {
    next(err);
  }
};

// POST /api/reports  (any logged-in user files a report — lives here for grouping with admin flow)
exports.createReport = async (req, res, next) => {
  try {
    const { targetType, targetId, reason } = req.body;
    const report = await Report.create({ reporterId: req.user._id, targetType, targetId, reason });
    res.status(201).json({ report });
  } catch (err) {
    next(err);
  }
};
