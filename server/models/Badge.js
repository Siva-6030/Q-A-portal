const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    icon: { type: String, default: '' },
    criteria: { type: String, required: true }, // human-readable; matched in reputationService
  },
  { timestamps: true }
);

module.exports = mongoose.model('Badge', badgeSchema);
