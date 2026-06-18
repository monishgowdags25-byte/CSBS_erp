const { query } = require('../config/db');
const AppError = require('../utils/AppError');

const mapNoticeRow = (row) => {
  if (!row) return null;
  return {
    _id: row._id,
    title: row.title,
    content: row.content,
    type: row.type,
    postedBy: {
      _id: row.user,
      username: row.username,
      role: row.role
    },
    targetAudience: row.targetAudience || [],
    attachments: row.attachments || [],
    isPinned: row.isPinned,
    createdAt: row.createdAt
  };
};

// @desc    Get all notices filtered by role audience
// @route   GET /api/v1/notices
// @access  Public / Private
exports.getNotices = async (req, res, next) => {
  try {
    const { type } = req.query;
    const userRole = req.user ? req.user.role : 'Guest';

    let queryText = `
      SELECT n.id AS "_id", n.title, n.content, n.type, n.posted_by AS "user", 
             n.target_audience AS "targetAudience", n.attachments, n.is_pinned AS "isPinned", 
             n.created_at AS "createdAt", u.username, u.role
      FROM notices n
      JOIN users u ON n.posted_by = u.id
      WHERE ($1 = ANY(n.target_audience) OR 'Guest' = ANY(n.target_audience))
    `;
    const params = [userRole];
    let paramIndex = 2;

    if (type) {
      queryText += ` AND n.type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }

    queryText += ` ORDER BY n.is_pinned DESC, n.created_at DESC`;

    const result = await query(queryText, params);
    const notices = result.rows.map(mapNoticeRow);

    res.status(200).json({
      success: true,
      count: notices.length,
      data: notices
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single notice
// @route   GET /api/v1/notices/:id
// @access  Public / Private
exports.getNotice = async (req, res, next) => {
  try {
    const queryText = `
      SELECT n.id AS "_id", n.title, n.content, n.type, n.posted_by AS "user", 
             n.target_audience AS "targetAudience", n.attachments, n.is_pinned AS "isPinned", 
             n.created_at AS "createdAt", u.username, u.role
      FROM notices n
      JOIN users u ON n.posted_by = u.id
      WHERE n.id = $1
    `;
    const result = await query(queryText, [req.params.id]);
    const notice = result.rows[0];

    if (!notice) {
      return next(new AppError('Notice not found.', 404, 'NOTICE_NOT_FOUND'));
    }

    // Check audience permissions
    const userRole = req.user ? req.user.role : 'Guest';
    const audienceList = notice.targetAudience || [];
    if (!audienceList.includes(userRole) && !audienceList.includes('Guest')) {
      return next(new AppError('You do not have permission to view this notice.', 403, 'UNAUTHORIZED_ACCESS'));
    }

    res.status(200).json({
      success: true,
      data: mapNoticeRow(notice)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new notice
// @route   POST /api/v1/notices
// @access  Private (Admin, HOD, Faculty only)
exports.createNotice = async (req, res, next) => {
  try {
    const { title, content, type, targetAudience, attachments, isPinned } = req.body;

    const allowedPoster = ['Super Admin', 'HOD', 'Faculty'].includes(req.user.role);
    if (!allowedPoster) {
      return next(new AppError('You do not have permission to post notices.', 403, 'UNAUTHORIZED_ACCESS'));
    }

    const tAudience = targetAudience || ['Student', 'Faculty'];

    const newNoticeRes = await query(
      `INSERT INTO notices (title, content, type, posted_by, target_audience, attachments, is_pinned) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING id AS "_id", title, content, type, posted_by AS "user", 
                 target_audience AS "targetAudience", attachments, is_pinned AS "isPinned", created_at AS "createdAt"`,
      [title, content, type || 'General', req.user.id, tAudience, attachments || [], isPinned || false]
    );

    const noticeRow = newNoticeRes.rows[0];

    // Get username & role of poster for mapped return
    const userRes = await query('SELECT username, role FROM users WHERE id = $1', [req.user.id]);
    const poster = userRes.rows[0];

    const completedNotice = {
      ...noticeRow,
      username: poster.username,
      role: poster.role
    };

    res.status(201).json({
      success: true,
      data: mapNoticeRow(completedNotice)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update notice
// @route   PUT /api/v1/notices/:id
// @access  Private (Admin, HOD, or Author)
exports.updateNotice = async (req, res, next) => {
  try {
    const noticeRes = await query('SELECT * FROM notices WHERE id = $1', [req.params.id]);
    const notice = noticeRes.rows[0];

    if (!notice) {
      return next(new AppError('Notice not found.', 404, 'NOTICE_NOT_FOUND'));
    }

    const isAuthor = notice.posted_by.toString() === req.user.id.toString();
    const isAdminOrHOD = ['Super Admin', 'HOD'].includes(req.user.role);

    if (!isAuthor && !isAdminOrHOD) {
      return next(new AppError('You are not authorized to update this notice.', 403, 'UNAUTHORIZED_ACCESS'));
    }

    let uTitle = notice.title;
    let uContent = notice.content;
    let uType = notice.type;
    let uTargetAudience = notice.target_audience;
    let uAttachments = notice.attachments;
    let uIsPinned = notice.is_pinned;

    if (req.body.title !== undefined) uTitle = req.body.title;
    if (req.body.content !== undefined) uContent = req.body.content;
    if (req.body.type !== undefined) uType = req.body.type;
    if (req.body.targetAudience !== undefined) uTargetAudience = req.body.targetAudience;
    if (req.body.attachments !== undefined) uAttachments = req.body.attachments;
    if (req.body.isPinned !== undefined) uIsPinned = req.body.isPinned;

    const updateRes = await query(
      `UPDATE notices SET title = $1, content = $2, type = $3, target_audience = $4, attachments = $5, is_pinned = $6 
       WHERE id = $7 
       RETURNING id AS "_id", title, content, type, posted_by AS "user", 
                 target_audience AS "targetAudience", attachments, is_pinned AS "isPinned", created_at AS "createdAt"`,
      [uTitle, uContent, uType, uTargetAudience, uAttachments, uIsPinned, req.params.id]
    );

    const noticeRow = updateRes.rows[0];

    // Fetch poster data
    const userRes = await query('SELECT username, role FROM users WHERE id = $1', [noticeRow.user]);
    const poster = userRes.rows[0];

    const completedNotice = {
      ...noticeRow,
      username: poster.username,
      role: poster.role
    };

    res.status(200).json({
      success: true,
      data: mapNoticeRow(completedNotice)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete notice
// @route   DELETE /api/v1/notices/:id
// @access  Private (Admin, HOD, or Author)
exports.deleteNotice = async (req, res, next) => {
  try {
    const noticeRes = await query('SELECT posted_by FROM notices WHERE id = $1', [req.params.id]);
    const notice = noticeRes.rows[0];

    if (!notice) {
      return next(new AppError('Notice not found.', 404, 'NOTICE_NOT_FOUND'));
    }

    const isAuthor = notice.posted_by.toString() === req.user.id.toString();
    const isAdminOrHOD = ['Super Admin', 'HOD'].includes(req.user.role);

    if (!isAuthor && !isAdminOrHOD) {
      return next(new AppError('You are not authorized to delete this notice.', 403, 'UNAUTHORIZED_ACCESS'));
    }

    await query('DELETE FROM notices WHERE id = $1', [req.params.id]);

    res.status(200).json({
      success: true,
      message: 'Notice removed successfully'
    });
  } catch (error) {
    next(error);
  }
};
