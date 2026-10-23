const mongoose = require('mongoose');

// Audit trail for every AI call — kept separate from Answers so we can track
// cost/usage per feature without bloating the Answers collection.
const aiResponseSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', default: null },
    answerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer', default: null },
    feature: {
      type: String,
      enum: [
        'answer_generation', 'code_explanation', 'grammar_improvement', 'summarization',
        'duplicate_detection', 'auto_tagging', 'spam_detection', 'toxicity_detection',
        'quality_score', 'debate_mode', 'eli5', 'recommendations',
      ],
      required: true,
    },
    prompt: { type: String, required: true },
    rawResponse: { type: String, required: true },
    model: { type: String, required: true },
    tokensUsed: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AIResponse', aiResponseSchema);
