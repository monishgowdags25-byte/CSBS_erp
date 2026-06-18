const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
const AppError = require('../utils/AppError');

const signAccessToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_ACCESS_SECRET || 'fallback_access_secret',
    { expiresIn: '15m' }
  );
};

const signRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret',
    { expiresIn: '7d' }
  );
};

const sendTokenResponse = (user, statusCode, res) => {
  const accessToken = signAccessToken(user.id);
  const refreshToken = signRefreshToken(user.id);

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Lax'
  };

  res.cookie('refreshToken', refreshToken, cookieOptions);

  // Remove password
  user.password = undefined;

  res.status(statusCode).json({
    success: true,
    accessToken,
    user
  });
};

// @desc    Register a new user (Admin / HOD only)
// @route   POST /api/v1/auth/register
// @access  Private/Admin-HOD
exports.register = async (req, res, next) => {
  try {
    const { username, email, password, role } = req.body;

    // Check if user already exists
    const existingResult = await query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email, username]
    );

    if (existingResult.rows.length > 0) {
      return next(new AppError('User already exists with this email or username.', 400, 'USER_EXISTS'));
    }

    // Role restrictions for HOD
    if (req.user && req.user.role === 'HOD') {
      if (role === 'Super Admin' || role === 'HOD') {
        return next(new AppError('HOD can only create Faculty, Student, and Guest users.', 403, 'FORBIDDEN_ROLE'));
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUserResult = await query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, username, email, role, is_active AS "isActive"',
      [username, email, hashedPassword, role]
    );

    const newUser = newUserResult.rows[0];

    res.status(201).json({
      success: true,
      message: `User created successfully with role ${role}`,
      user: newUser
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Please provide email and password.', 400, 'MISSING_CREDENTIALS'));
    }

    // Check for user
    const userResult = await query(
      'SELECT id, username, email, password, role, is_active AS "isActive" FROM users WHERE email = $1',
      [email]
    );
    const user = userResult.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return next(new AppError('Invalid credentials.', 401, 'INVALID_CREDENTIALS'));
    }

    if (!user.isActive) {
      return next(new AppError('Your account has been deactivated.', 403, 'ACCOUNT_INACTIVE'));
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/v1/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  try {
    res.cookie('refreshToken', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get new tokens using Refresh Token
// @route   POST /api/v1/auth/refresh
// @access  Public
exports.refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken || refreshToken === 'none') {
      return next(new AppError('Refresh token not found. Please log in again.', 401, 'REFRESH_TOKEN_MISSING'));
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret');
    } catch (err) {
      return next(new AppError('Invalid refresh token. Please login again.', 401, 'INVALID_REFRESH_TOKEN'));
    }

    const userResult = await query(
      'SELECT id, username, email, role, is_active AS "isActive" FROM users WHERE id = $1',
      [decoded.id]
    );
    const user = userResult.rows[0];

    if (!user) {
      return next(new AppError('User not found.', 401, 'USER_NOT_FOUND'));
    }

    if (!user.isActive) {
      return next(new AppError('Account is inactive.', 403, 'ACCOUNT_INACTIVE'));
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user details & profile
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const userResult = await query(
      'SELECT id, username, email, role, is_active AS "isActive" FROM users WHERE id = $1',
      [req.user.id]
    );
    const user = userResult.rows[0];

    if (!user) {
      return next(new AppError('User not found.', 404, 'USER_NOT_FOUND'));
    }

    let profile = null;

    if (user.role === 'Student') {
      const profileResult = await query(
        'SELECT id AS "_id", user_id AS "user", student_id AS "studentId", first_name AS "firstName", last_name AS "lastName", semester, section, roll_no AS "rollNo", contact_no AS "contactNo", parent_contact AS "parentContact", dob, address, cgpa FROM student_profiles WHERE user_id = $1',
        [user.id]
      );
      if (profileResult.rows.length > 0) {
        const row = profileResult.rows[0];
        profile = {
          ...row,
          academicDetails: {
            tenthPercentage: 0,
            twelfthPercentage: 0,
            cgpa: Number(row.cgpa)
          }
        };
      }
    } else if (user.role === 'Faculty' || user.role === 'HOD') {
      const profileResult = await query(
        'SELECT id AS "_id", user_id AS "user", faculty_id AS "facultyId", first_name AS "firstName", last_name AS "lastName", designation, qualifications, specialization, joining_date AS "joiningDate", subjects_allocated AS "subjectsAllocated" FROM faculty_profiles WHERE user_id = $1',
        [user.id]
      );
      if (profileResult.rows.length > 0) {
        profile = profileResult.rows[0];
      }
    }

    res.status(200).json({
      success: true,
      user,
      profile
    });
  } catch (error) {
    next(error);
  }
};
