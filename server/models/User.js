const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    avatar: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 300 },
    reputation: { type: Number, default: 0 },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    badges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Badge' }],
    categoriesFollowed: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    streak: {
      count: { type: Number, default: 0 },
      lastActiveDate: { type: Date, default: null },
    },
    isBanned: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.index({ name: 'text', bio: 'text' });

module.exports = mongoose.model('User', userSchema);
