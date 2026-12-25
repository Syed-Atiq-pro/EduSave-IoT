// Centralized error handler. Every controller uses asyncHandler(), so
// any thrown error (including our custom ApiError) lands here instead
// of crashing the process. This is the ONLY place that formats error
// responses, keeping every endpoint's error shape identical.

import logger from '../utils/logger.js';

export const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Firebase-specific error shapes get translated into clean messages.
  if (err.code === 'permission-denied') {
    statusCode = 403;
    message = 'Permission denied by Firestore rules.';
  }

  logger.error(`${req.method} ${req.originalUrl} - ${message}`, {
    statusCode,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || [],
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

// Catches synchronous crashes that slip past everything else so the
// Node process itself never dies from an unhandled exception.
export const attachProcessSafetyNets = () => {
  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Promise Rejection', { reason: reason?.message || reason });
  });

  process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception', { message: err.message, stack: err.stack });
  });
};
