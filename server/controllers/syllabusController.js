const { query } = require('../config/db');
const AppError = require('../utils/AppError');
const { handleFileUpload } = require('../utils/upload');

const mapSyllabusRow = (row) => {
  if (!row) return null;
  return {
    _id: row._id,
    subjectCode: row.subjectCode,
    subjectName: row.subjectName,
    semester: row.semester,
    track: row.track,
    syllabusPdfUrl: row.syllabusPdfUrl,
    version: row.version,
    uploadedBy: {
      id: row.user,
      username: row.username,
      role: row.role
    }
  };
};

// @desc    Get all syllabus records
// @route   GET /api/v1/syllabus
// @access  Public
exports.getSyllabi = async (req, res, next) => {
  try {
    const { semester, track, search } = req.query;
    let queryText = `
      SELECT s.id AS "_id", s.subject_code AS "subjectCode", s.subject_name AS "subjectName", 
             s.semester, s.track, s.syllabus_pdf_url AS "syllabusPdfUrl", s.version, 
             s.uploaded_by AS "user", u.username, u.role
      FROM syllabus s 
      JOIN users u ON s.uploaded_by = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (semester) {
      queryText += ` AND s.semester = $${paramIndex}`;
      params.push(Number(semester));
      paramIndex++;
    }

    if (track) {
      queryText += ` AND s.track = $${paramIndex}`;
      params.push(track);
      paramIndex++;
    }

    if (search) {
      queryText += ` AND (s.subject_code ILIKE $${paramIndex} OR s.subject_name ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    queryText += ` ORDER BY s.semester ASC, s.subject_name ASC`;

    const result = await query(queryText, params);
    const syllabusList = result.rows.map(mapSyllabusRow);

    res.status(200).json({
      success: true,
      count: syllabusList.length,
      data: syllabusList
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single syllabus record
// @route   GET /api/v1/syllabus/:id
// @access  Public
exports.getSyllabus = async (req, res, next) => {
  try {
    const queryText = `
      SELECT s.id AS "_id", s.subject_code AS "subjectCode", s.subject_name AS "subjectName", 
             s.semester, s.track, s.syllabus_pdf_url AS "syllabusPdfUrl", s.version, 
             s.uploaded_by AS "user", u.username, u.role
      FROM syllabus s 
      JOIN users u ON s.uploaded_by = u.id
      WHERE s.id = $1
    `;
    const result = await query(queryText, [req.params.id]);
    const syllabus = result.rows[0];

    if (!syllabus) {
      return next(new AppError('Syllabus not found.', 404, 'SYLLABUS_NOT_FOUND'));
    }

    res.status(200).json({
      success: true,
      data: mapSyllabusRow(syllabus)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new syllabus entry
// @route   POST /api/v1/syllabus
// @access  Private (Admin, HOD only)
exports.createSyllabus = async (req, res, next) => {
  try {
    const { subjectCode, subjectName, semester, track, version } = req.body;

    if (!req.file) {
      return next(new AppError('Please upload a syllabus PDF file.', 400, 'FILE_REQUIRED'));
    }

    const codeUpper = subjectCode.toUpperCase();

    // Check duplicate subject code
    const existingRes = await query('SELECT id FROM syllabus WHERE subject_code = $1', [codeUpper]);
    if (existingRes.rows.length > 0) {
      return next(new AppError(`Syllabus for subject code ${subjectCode} already exists.`, 400, 'DUPLICATE_SUBJECT'));
    }

    const fileUrl = await handleFileUpload(req.file);

    const newSyllabusRes = await query(
      `INSERT INTO syllabus (subject_code, subject_name, semester, track, syllabus_pdf_url, version, uploaded_by) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING id AS "_id", subject_code AS "subjectCode", subject_name AS "subjectName", 
                 semester, track, syllabus_pdf_url AS "syllabusPdfUrl", version, uploaded_by AS "user"`,
      [codeUpper, subjectName, Number(semester), track, fileUrl, version || '1.0.0', req.user.id]
    );

    const syllabusRow = newSyllabusRes.rows[0];

    // Fetch uploader info
    const userRes = await query('SELECT username, role FROM users WHERE id = $1', [req.user.id]);
    const uploader = userRes.rows[0];

    const completedSyllabus = {
      ...syllabusRow,
      username: uploader.username,
      role: uploader.role
    };

    res.status(201).json({
      success: true,
      data: mapSyllabusRow(completedSyllabus)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update syllabus entry
// @route   PUT /api/v1/syllabus/:id
// @access  Private (Admin, HOD only)
exports.updateSyllabus = async (req, res, next) => {
  try {
    const syllabusRes = await query('SELECT * FROM syllabus WHERE id = $1', [req.params.id]);
    const syllabus = syllabusRes.rows[0];

    if (!syllabus) {
      return next(new AppError('Syllabus not found.', 404, 'SYLLABUS_NOT_FOUND'));
    }

    let uSubjectCode = syllabus.subject_code;
    let uSubjectName = syllabus.subject_name;
    let uSemester = syllabus.semester;
    let uTrack = syllabus.track;
    let uVersion = syllabus.version;
    let uSyllabusPdfUrl = syllabus.syllabus_pdf_url;

    if (req.body.subjectCode !== undefined) uSubjectCode = req.body.subjectCode.toUpperCase();
    if (req.body.subjectName !== undefined) uSubjectName = req.body.subjectName;
    if (req.body.semester !== undefined) uSemester = Number(req.body.semester);
    if (req.body.track !== undefined) uTrack = req.body.track;
    if (req.body.version !== undefined) uVersion = req.body.version;

    if (req.file) {
      const fileUrl = await handleFileUpload(req.file);
      uSyllabusPdfUrl = fileUrl;
    }

    const updateRes = await query(
      `UPDATE syllabus SET subject_code = $1, subject_name = $2, semester = $3, track = $4, version = $5, syllabus_pdf_url = $6 
       WHERE id = $7 
       RETURNING id AS "_id", subject_code AS "subjectCode", subject_name AS "subjectName", 
                 semester, track, syllabus_pdf_url AS "syllabusPdfUrl", version, uploaded_by AS "user"`,
      [uSubjectCode, uSubjectName, uSemester, uTrack, uVersion, uSyllabusPdfUrl, req.params.id]
    );

    const syllabusRow = updateRes.rows[0];

    // Fetch uploader info
    const userRes = await query('SELECT username, role FROM users WHERE id = $1', [syllabusRow.user]);
    const uploader = userRes.rows[0];

    const completedSyllabus = {
      ...syllabusRow,
      username: uploader.username,
      role: uploader.role
    };

    res.status(200).json({
      success: true,
      data: mapSyllabusRow(completedSyllabus)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete syllabus entry
// @route   DELETE /api/v1/syllabus/:id
// @access  Private (Admin, HOD only)
exports.deleteSyllabus = async (req, res, next) => {
  try {
    const syllabusRes = await query('SELECT id FROM syllabus WHERE id = $1', [req.params.id]);
    const syllabus = syllabusRes.rows[0];

    if (!syllabus) {
      return next(new AppError('Syllabus not found.', 404, 'SYLLABUS_NOT_FOUND'));
    }

    await query('DELETE FROM syllabus WHERE id = $1', [req.params.id]);

    res.status(200).json({
      success: true,
      message: 'Syllabus removed successfully'
    });
  } catch (error) {
    next(error);
  }
};
