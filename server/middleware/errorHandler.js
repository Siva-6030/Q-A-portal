// Central error handler — every controller wraps its logic in try/catch and
// calls next(err); this formats a consistent JSON error response.
function errorHandler(err, req, res, next) {
  console.error(err.stack);
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.originalUrl}` });
}

module.exports = { errorHandler, notFound };
