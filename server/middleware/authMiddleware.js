const admin = require('../config/firebaseAdmin');
const User = require('../models/User');

// Verifies the Firebase ID token and attaches the matching Mongo user to req.user.
// If this is the user's first authenticated request, create their Mongo profile.
async function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
    if (!token) return res.status(401).json({ error: 'No auth token provided' });

    const decoded = await admin.auth().verifyIdToken(token);

    let user = await User.findOne({ firebaseUid: decoded.uid });
    if (!user) {
      user = await User.create({
        firebaseUid: decoded.uid,
        name: decoded.name || decoded.email.split('@')[0],
        email: decoded.email,
        avatar: decoded.picture || '',
        emailVerified: decoded.email_verified || false,
      });
    }

    if (user.isBanned) return res.status(403).json({ error: 'Account banned' });

    // Firebase is the source of truth for verification status — sync it in case
    // the user verified their email after their Mongo profile was first created.
    if (decoded.email_verified && !user.emailVerified) {
      user.emailVerified = true;
      await user.save();
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  next();
}

module.exports = { authMiddleware, requireAdmin };
