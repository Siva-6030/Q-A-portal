const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true, index: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null when isAIGenerated
    body: { type: String, required: true },
    isAIGenerated: { type: Boolean, default: false },
    aiConfidenceScore: { type: Number, min: 0, max: 100, default: null },
    qualityScores: {
      accuracy: { type: Number, min: 0, max: 100, default: null },
      completeness: { type: Number, min: 0, max: 100, default: null },
      readability: { type: Number, min: 0, max: 100, default: null },
    },
    isAccepted: { type: Boolean, default: false },
    voteScore: { type: Number, default: 0 },
    reportCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

answerSchema.index({ questionId: 1, voteScore: -1 });

module.exports = mongoose.model('Answer', answerSchema);
