const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    parentType: { type: String, enum: ['question', 'answer'], required: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, maxlength: 1000 },
    parentCommentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null }, // for nested replies
  },
  { timestamps: true }
);

module.exports = mongoose.model('Comment', commentSchema);
