const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: ['question', 'answer'], required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    value: { type: Number, enum: [1, -1], required: true },
  },
  { timestamps: true }
);

// One vote per user per target — upserts handle changing/removing a vote.
voteSchema.index({ userId: 1, targetId: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
