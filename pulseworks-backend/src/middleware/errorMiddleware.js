const multer = require('multer');

// Handle requests to routes that do not exist
function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

// Global error-handling middleware returning clean JSON errors
function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';

  // Handle Multer upload errors (e.g., file larger than 5 MB)
  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Image attachment must be 5 MB or smaller.';
    }
  }

  // Handle invalid MongoDB ObjectId values
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format.';
  }

  // Handle Mongoose schema validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(' ');
  }

  // Handle duplicate unique field errors (e.g., duplicate email)
  if (err.code === 11000) {
    statusCode = 400;
    message = 'A record with that unique value already exists.';
  }

  const responseBody = { message };

  // Never expose stack traces in production
  if (process.env.NODE_ENV !== 'production') {
    responseBody.stack = err.stack;
  }

  res.status(statusCode).json(responseBody);
}

module.exports = { notFound, errorHandler };
