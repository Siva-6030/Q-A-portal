const Comment = require('../models/Comment');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const notificationService = require('../services/notificationService');
const reputationService = require('../services/reputationService');

// GET /api/comments?parentType=&parentId=
exports.getComments = async (req, res, next) => {
  try {
    const { parentType, parentId } = req.query;
    const comments = await Comment.find({ parentType, parentId })
      .populate('authorId', 'name avatar')
      .sort({ createdAt: 1 });
    res.json({ comments });
  } catch (err) {
    next(err);
  }
};

// POST /api/comments  { parentType, parentId, body, parentCommentId? }
exports.createComment = async (req, res, next) => {
  try {
    const { parentType, parentId, body, parentCommentId } = req.body;
    if (!body) return res.status(400).json({ error: 'Comment body is required' });

    const comment = await Comment.create({
      parentType,
      parentId,
      body,
      parentCommentId: parentCommentId || null,
      authorId: req.user._id,
    });

    await reputationService.awardPoints(req.user._id, 'posted_comment', 'comment', comment._id);

    // Notify the owner of whatever this comment is attached to
    const parentDoc =
      parentType === 'question' ? await Question.findById(parentId) : await Answer.findById(parentId);

    if (parentDoc && parentDoc.authorId && String(parentDoc.authorId) !== String(req.user._id)) {
      await notificationService.notify({
        userId: parentDoc.authorId,
        type: parentCommentId ? 'reply' : 'new_comment',
        message: `${req.user.name} commented on your ${parentType}`,
        link: `/questions/${parentType === 'question' ? parentId : parentDoc.questionId}`,
      });
    }

    const populated = await comment.populate('authorId', 'name avatar');
    res.status(201).json({ comment: populated });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/comments/:id
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (String(comment.authorId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this comment' });
    }
    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    next(err);
  }
};
