const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: {
      type: String,
      enum: ['asked_question', 'posted_answer', 'posted_comment', 'answer_accepted', 'upvoted', 'earned_badge'],
      required: true,
    },
    targetType: { type: String, enum: ['question', 'answer', 'comment', 'badge'], required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
