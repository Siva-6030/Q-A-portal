const Answer = require('../models/Answer');
const Question = require('../models/Question');
const Report = require('../models/Report');
const aiService = require('../services/aiService');
const reputationService = require('../services/reputationService');
const notificationService = require('../services/notificationService');
const { getIO } = require('../config/socket');

// POST /api/answers  { questionId, body }
exports.createAnswer = async (req, res, next) => {
  try {
    const { questionId, body } = req.body;
    if (!body) return res.status(400).json({ error: 'Answer body is required' });

    const question = await Question.findById(questionId);
    if (!question) return res.status(404).json({ error: 'Question not found' });

    // Moderation fails OPEN (see aiService.moderateContent) — the answer posts either way.
    // If flagged, it's auto-reported for admin review rather than silently allowed through.
    const moderation = await aiService.moderateContent(body);

    const answer = await Answer.create({
      questionId,
      authorId: req.user._id,
      body,
      isAIGenerated: false,
    });

    if (moderation.isSpam || moderation.isToxic) {
      await Report.create({
        reporterId: req.user._id, // system-generated, but Report requires a reporter; the author's own ID marks it as auto-flagged rather than user-filed
        targetType: 'answer',
        targetId: answer._id,
        reason: `Auto-flagged by AI moderation: ${moderation.reason || (moderation.isSpam ? 'spam' : 'toxicity')}`,
      });
    }

    question.answerCount += 1;
    if (question.status === 'open') question.status = 'answered';
    await question.save();

    await reputationService.awardPoints(req.user._id, 'posted_answer', 'answer', answer._id);
    await reputationService.updateStreak(req.user._id);

    if (String(question.authorId) !== String(req.user._id)) {
      await notificationService.notify({
        userId: question.authorId,
        type: 'new_answer',
        message: `${req.user.name} answered your question: "${question.title}"`,
        link: `/questions/${question._id}`,
      });
    }

    try {
      getIO().to(`question:${questionId}`).emit('newAnswer', { questionId, answer });
    } catch {}

    res.status(201).json({ answer, moderationFlag: moderation.isSpam || moderation.isToxic ? moderation : null });
  } catch (err) {
    next(err);
  }
};

// PUT /api/answers/:id
exports.updateAnswer = async (req, res, next) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) return res.status(404).json({ error: 'Answer not found' });
    if (String(answer.authorId) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Not authorized to edit this answer' });
    }
    answer.body = req.body.body || answer.body;
    await answer.save();
    res.json({ answer });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/answers/:id
exports.deleteAnswer = async (req, res, next) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) return res.status(404).json({ error: 'Answer not found' });
    if (String(answer.authorId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this answer' });
    }
    await answer.deleteOne();
    await Question.updateOne({ _id: answer.questionId }, { $inc: { answerCount: -1 } });
    res.json({ message: 'Answer deleted' });
  } catch (err) {
    next(err);
  }
};

// GET /api/answers/:id/quality-score  (Smart Quality Score feature)
exports.getQualityScore = async (req, res, next) => {
  try {
    const answer = await Answer.findById(req.params.id).populate('questionId', 'title');
    if (!answer) return res.status(404).json({ error: 'Answer not found' });

    const scores = await aiService.scoreAnswerQuality({
      questionTitle: answer.questionId.title,
      answerBody: answer.body,
    });
    answer.qualityScores = scores;
    await answer.save();

    res.json({ qualityScores: scores });
  } catch (err) {
    next(err);
  }
};

// POST /api/answers/eli5  { answerId }  — Explain Like I'm 5 toggle
exports.explainLikeImFive = async (req, res, next) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) return res.status(404).json({ error: 'Answer not found' });
    const simplified = await aiService.explainLikeImFive(answer.body);
    res.json({ simplified });
  } catch (err) {
    if (err.name === 'AIUnavailableError') {
      return res.status(503).json({ error: 'AI is temporarily unavailable — try again in a moment.' });
    }
    next(err);
  }
};

// POST /api/answers/debate  { answerIdA, answerIdB }  — AI Debate Mode
exports.debateAnswers = async (req, res, next) => {
  try {
    const { answerIdA, answerIdB } = req.body;
    const [a, b] = await Promise.all([Answer.findById(answerIdA), Answer.findById(answerIdB)]);
    if (!a || !b) return res.status(404).json({ error: 'One or both answers not found' });

    const question = await Question.findById(a.questionId).select('title');
    const result = await aiService.debateAnswers({
      questionTitle: question.title,
      answerA: a.body,
      answerB: b.body,
    });

    if (!result) {
      return res.status(502).json({ error: "AI's comparison came back in an unexpected format — try again." });
    }

    res.json({ debate: result });
  } catch (err) {
    if (err.name === 'AIUnavailableError') {
      return res.status(503).json({ error: 'AI is temporarily unavailable — try again in a moment.' });
    }
    next(err);
  }
};
