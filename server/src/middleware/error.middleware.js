import logger from '../utils/logger.js';

const errorHandler = (err, req, res, next) => {
  logger.error({
    error: err.message,
    method: req.method,
    url: req.originalUrl,
    stack: err.stack
  }, 'Request error');

  const statusCode = err.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500
      ? 'Internal server error'
      : err.message
  });
};

export default errorHandler;