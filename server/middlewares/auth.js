const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const AppError = require('../utils/AppError');

// Verify JWT Access Token
const authenticate = async (req, res, next) => {
  try {
    let token;
    
    // Check Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      return next(new AppError('Authentication required. Please log in.', 401, 'AUTH_REQUIRED'));
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'fallback_access_secret');

    // Check if user still exists
    const result = await query('SELECT id, username, email, role, is_active AS "isActive" FROM users WHERE id = $1', [decoded.id]);
    const user = result.rows[0];
    if (!user) {
      return next(new AppError('The user belonging to this token no longer exists.', 401, 'USER_NOT_FOUND'));
    }

    // Check if user is active
    if (!user.isActive) {
      return next(new AppError('Your account has been deactivated. Please contact administration.', 403, 'ACCOUNT_INACTIVE'));
    }

    // Grant access and assign decoded fields to request
    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Token expired. Please refresh session.', 401, 'TOKEN_EXPIRED'));
    }
    return next(new AppError('Invalid token. Please login again.', 401, 'INVALID_TOKEN'));
  }
};

// Optional JWT Authentication (doesn't throw 401 if missing, defaults to Guest)
const optionalAuthenticate = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'fallback_access_secret');
    const result = await query('SELECT id, username, email, role, is_active AS "isActive" FROM users WHERE id = $1', [decoded.id]);
    const user = result.rows[0];
    
    if (user && user.isActive) {
      req.user = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      };
    } else {
      req.user = null;
    }
    next();
  } catch (error) {
    req.user = null;
    next();
  }
};

// Check User Roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action.', 403, 'UNAUTHORIZED_ACCESS')
      );
    }
    next();
  };
};

module.exports = {
  authenticate,
  optionalAuthenticate,
  authorize
};

