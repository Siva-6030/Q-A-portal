const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    body: { type: String, required: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tags: [{ type: String, lowercase: true, trim: true }],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
    status: { type: String, enum: ['open', 'answered', 'closed'], default: 'open' },
    acceptedAnswerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer', default: null },

    // AI Answer Race fields
    aiRaceDeadline: { type: Date, required: true },
    aiRaceResolved: { type: Boolean, default: false }, // true once the 60s job has run
    aiAnswerGenerated: { type: Boolean, default: false },

    viewCount: { type: Number, default: 0 },
    voteScore: { type: Number, default: 0 },
    answerCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

questionSchema.index({ title: 'text', body: 'text', tags: 'text' });
questionSchema.index({ createdAt: -1 });
questionSchema.index({ voteScore: -1 });

module.exports = mongoose.model('Question', questionSchema);
