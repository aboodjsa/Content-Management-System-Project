const logger = require('../utils/logger');
const { errorResponse } = require('../utils/helpers');

const notFound = (req, res, next) => {
  res.status(404).json(errorResponse(`Route ${req.originalUrl} not found`));
};

const errorHandler = (err, req, res, next) => {
  logger.error(err.stack || err.message);

  if (err.status) {
    return res.status(err.status).json(errorResponse(err.message));
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json(errorResponse('Invalid JSON in request body'));
  }

  if (process.env.NODE_ENV === 'production') {
    return res.status(500).json(errorResponse('Internal server error'));
  }

  res.status(500).json(errorResponse(
    err.message || 'Internal server error',
    process.env.NODE_ENV === 'development' ? err.stack : undefined
  ));
};

module.exports = { notFound, errorHandler };
