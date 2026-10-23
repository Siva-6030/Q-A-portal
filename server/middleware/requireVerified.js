// Blocks write actions (asking questions, answering, commenting) until the
// user has verified their email. Read access still works unverified.
function requireVerified(req, res, next) {
  if (!req.user.emailVerified) {
    return res.status(403).json({
      error: 'Please verify your email before posting. Check your inbox for the verification link.',
    });
  }
  next();
}

module.exports = requireVerified;
