const Bookmark = require('../models/Bookmark');

// GET /api/bookmarks
exports.getBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.user._id }).populate({
      path: 'questionId',
      populate: { path: 'authorId', select: 'name avatar' },
    });
    res.json({ bookmarks });
  } catch (err) {
    next(err);
  }
};

// POST /api/bookmarks  { questionId }  — toggles on/off
exports.toggleBookmark = async (req, res, next) => {
  try {
    const { questionId } = req.body;
    const existing = await Bookmark.findOne({ userId: req.user._id, questionId });

    if (existing) {
      await existing.deleteOne();
      return res.json({ bookmarked: false });
    }

    await Bookmark.create({ userId: req.user._id, questionId });
    res.json({ bookmarked: true });
  } catch (err) {
    next(err);
  }
};
