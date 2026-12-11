const multer = require('multer');

/**
 * Centralized error handler. Every error reaches the browser as clean
 * JSON ({ success: false, error }) — raw provider/internal error detail
 * is logged server-side only, never sent to the client.
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, error: 'File is too large. Maximum size is 25 MB.' });
    }
    return res.status(400).json({ success: false, error: err.message });
  }

  // Errors we throw on purpose always carry a `status` and a user-safe
  // message (they never contain the API key or raw provider output).
  // Anything else is an unexpected bug, so the browser only gets a
  // generic message and the real error stays in the server log.
  const isExpected = Boolean(err.status);
  const status = err.status || 500;

  console.error('[AI Study Assistant]', err);

  const message = isExpected
    ? err.message
    : 'Something went wrong while processing your request. Please try again.';

  res.status(status).json({ success: false, error: message });
}

module.exports = errorHandler;
