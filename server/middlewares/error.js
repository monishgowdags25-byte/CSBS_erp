const AppError = require('../utils/AppError');

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  let responseError = {
    success: false,
    message: err.message || 'Something went wrong on our server.',
    errorCode: err.errorCode || 'INTERNAL_ERROR',
    details: err.details || null
  };

  // Log detailed error for server side tracking
  if (process.env.NODE_ENV !== 'test') {
    console.error(`[Error Log] API Path: ${req.originalUrl}`);
    console.error(err);
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    responseError.statusCode = 400;
    responseError.message = 'Validation Error';
    responseError.errorCode = 'VALIDATION_ERROR';
    responseError.details = Object.keys(err.errors).reduce((acc, key) => {
      acc[key] = err.errors[key].message;
      return acc;
    }, {});
    return res.status(400).json(responseError);
  }

  // Handle Mongoose Duplicate Key Error
  if (err.code === 11000) {
    responseError.statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    responseError.message = `Duplicate field value entered: ${field}. Please use another value.`;
    responseError.errorCode = 'DUPLICATE_ENTRY';
    responseError.details = { [field]: 'Must be unique' };
    return res.status(400).json(responseError);
  }

  // Handle JWT Error
  if (err.name === 'JsonWebTokenError') {
    responseError.statusCode = 401;
    responseError.message = 'Invalid token. Please login again.';
    responseError.errorCode = 'INVALID_TOKEN';
    return res.status(401).json(responseError);
  }

  res.status(err.statusCode).json(responseError);
};

module.exports = errorHandler;
