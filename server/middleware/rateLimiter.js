const rateLimit = require('express-rate-limit');

// General API limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { error: 'Too many requests, please try again later.' },
});

// Stricter limiter for AI endpoints — these cost money per call.
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  message: { error: 'AI request limit reached, please slow down.' },
});

module.exports = { apiLimiter, aiLimiter };
