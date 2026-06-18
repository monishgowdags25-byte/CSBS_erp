const { query } = require('../config/db');
const AppError = require('../utils/AppError');

const mapFacultyRow = (row) => {
  if (!row) return null;
  return {
    _id: row._id,
    user: {
      id: row.user,
      username: row.username,
      email: row.email,
      role: row.role,
      isActive: row.isActive
    },
    facultyId: row.facultyId,
    firstName: row.firstName,
    lastName: row.lastName,
    designation: row.designation,
    qualifications: row.qualifications || [],
    specialization: row.specialization || [],
    joiningDate: row.joiningDate,
    subjectsAllocated: row.subjectsAllocated || []
  };
};

// @desc    Get all faculty members (Publicly available directory)
// @route   GET /api/v1/faculty
// @access  Public
exports.getFaculty = async (req, res, next) => {
  try {
    const { search } = req.query;
    let queryText = `
      SELECT f.id AS "_id", f.user_id AS "user", f.faculty_id AS "facultyId", 
             f.first_name AS "firstName", f.last_name AS "lastName", f.designation, 
             f.qualifications, f.specialization, f.joining_date AS "joiningDate", 
             f.subjects_allocated AS "subjectsAllocated", u.username, u.email, u.role, u.is_active AS "isActive"
      FROM faculty_profiles f
      JOIN users u ON f.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      queryText += ` AND (f.first_name ILIKE $1 OR f.last_name ILIKE $1 OR f.designation ILIKE $1 OR $2 = ANY(f.specialization))`;
      params.push(`%${search}%`, search);
    }

    const result = await query(queryText, params);
    const facultyList = result.rows.map(mapFacultyRow);

    res.status(200).json({
      success: true,
      count: facultyList.length,
      data: facultyList
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single faculty profile
// @route   GET /api/v1/faculty/:id
// @access  Public
exports.getFacultyMember = async (req, res, next) => {
  try {
    const queryText = `
      SELECT f.id AS "_id", f.user_id AS "user", f.faculty_id AS "facultyId", 
             f.first_name AS "firstName", f.last_name AS "lastName", f.designation, 
             f.qualifications, f.specialization, f.joining_date AS "joiningDate", 
             f.subjects_allocated AS "subjectsAllocated", u.username, u.email, u.role, u.is_active AS "isActive"
      FROM faculty_profiles f
      JOIN users u ON f.user_id = u.id
      WHERE f.id = $1
    `;
    const result = await query(queryText, [req.params.id]);
    const member = result.rows[0];

    if (!member) {
      return next(new AppError('Faculty profile not found.', 404, 'PROFILE_NOT_FOUND'));
    }

    res.status(200).json({
      success: true,
      data: mapFacultyRow(member)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create faculty profile (Admin/HOD only)
// @route   POST /api/v1/faculty
// @access  Private (Admin/HOD)
exports.createFacultyProfile = async (req, res, next) => {
  try {
    const { userId, facultyId, firstName, lastName, designation, qualifications, specialization, joiningDate, subjectsAllocated } = req.body;

    const userRes = await query('SELECT id, role FROM users WHERE id = $1', [userId]);
    const userRecord = userRes.rows[0];

    if (!userRecord) {
      return next(new AppError('Assigned user not found.', 404, 'USER_NOT_FOUND'));
    }

    if (!['Faculty', 'HOD', 'Super Admin'].includes(userRecord.role)) {
      return next(new AppError('Assigned user must be Faculty, HOD, or Admin.', 400, 'INVALID_USER_ROLE'));
    }

    // Check duplicate profile
    const existingRes = await query(
      'SELECT id FROM faculty_profiles WHERE user_id = $1 OR faculty_id = $2',
      [userId, facultyId.toUpperCase()]
    );
    if (existingRes.rows.length > 0) {
      return next(new AppError('Faculty profile or Faculty ID already exists.', 400, 'PROFILE_EXISTS'));
    }

    const newProfileRes = await query(
      `INSERT INTO faculty_profiles 
       (user_id, faculty_id, first_name, last_name, designation, qualifications, specialization, joining_date, subjects_allocated) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING id AS "_id", user_id AS "user", faculty_id AS "facultyId", first_name AS "firstName", 
                 last_name AS "lastName", designation, qualifications, specialization, joining_date AS "joiningDate", 
                 subjects_allocated AS "subjectsAllocated"`,
      [userId, facultyId.toUpperCase(), firstName, lastName, designation, qualifications || [], specialization || [], joiningDate || null, subjectsAllocated || []]
    );

    const profile = newProfileRes.rows[0];

    res.status(201).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update faculty profile
// @route   PUT /api/v1/faculty/:id
// @access  Private (Admin/HOD or faculty owner)
exports.updateFacultyProfile = async (req, res, next) => {
  try {
    const profileRes = await query('SELECT * FROM faculty_profiles WHERE id = $1', [req.params.id]);
    let profile = profileRes.rows[0];

    if (!profile) {
      return next(new AppError('Faculty profile not found.', 404, 'PROFILE_NOT_FOUND'));
    }

    const isOwner = profile.user_id.toString() === req.user.id.toString();
    const isAdminOrHOD = ['Super Admin', 'HOD'].includes(req.user.role);

    if (!isOwner && !isAdminOrHOD) {
      return next(new AppError('You are not authorized to update this profile.', 403, 'UNAUTHORIZED_ACCESS'));
    }

    let uFacultyId = profile.faculty_id;
    let uFirstName = profile.first_name;
    let uLastName = profile.last_name;
    let uDesignation = profile.designation;
    let uQualifications = profile.qualifications;
    let uSpecialization = profile.specialization;
    let uJoiningDate = profile.joining_date;
    let uSubjectsAllocated = profile.subjects_allocated;

    if (!isAdminOrHOD && isOwner) {
      if (req.body.firstName !== undefined) uFirstName = req.body.firstName;
      if (req.body.lastName !== undefined) uLastName = req.body.lastName;
      if (req.body.qualifications !== undefined) uQualifications = req.body.qualifications;
      if (req.body.specialization !== undefined) uSpecialization = req.body.specialization;
    } else {
      if (req.body.facultyId !== undefined) uFacultyId = req.body.facultyId.toUpperCase();
      if (req.body.firstName !== undefined) uFirstName = req.body.firstName;
      if (req.body.lastName !== undefined) uLastName = req.body.lastName;
      if (req.body.designation !== undefined) uDesignation = req.body.designation;
      if (req.body.qualifications !== undefined) uQualifications = req.body.qualifications;
      if (req.body.specialization !== undefined) uSpecialization = req.body.specialization;
      if (req.body.joiningDate !== undefined) uJoiningDate = req.body.joiningDate || null;
      if (req.body.subjectsAllocated !== undefined) uSubjectsAllocated = req.body.subjectsAllocated;
    }

    const updateRes = await query(
      `UPDATE faculty_profiles SET 
       faculty_id = $1, first_name = $2, last_name = $3, designation = $4, qualifications = $5, 
       specialization = $6, joining_date = $7, subjects_allocated = $8 
       WHERE id = $9 
       RETURNING id AS "_id", user_id AS "user", faculty_id AS "facultyId", first_name AS "firstName", 
                 last_name AS "lastName", designation, qualifications, specialization, joining_date AS "joiningDate", 
                 subjects_allocated AS "subjectsAllocated"`,
      [uFacultyId, uFirstName, uLastName, uDesignation, uQualifications, uSpecialization, uJoiningDate, uSubjectsAllocated, req.params.id]
    );

    const updatedProfile = updateRes.rows[0];

    res.status(200).json({
      success: true,
      data: updatedProfile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete faculty profile
// @route   DELETE /api/v1/faculty/:id
// @access  Private (Admin/HOD)
exports.deleteFacultyProfile = async (req, res, next) => {
  try {
    const profileRes = await query('SELECT id FROM faculty_profiles WHERE id = $1', [req.params.id]);
    const profile = profileRes.rows[0];

    if (!profile) {
      return next(new AppError('Faculty profile not found.', 404, 'PROFILE_NOT_FOUND'));
    }

    await query('DELETE FROM faculty_profiles WHERE id = $1', [req.params.id]);

    res.status(200).json({
      success: true,
      message: 'Faculty profile removed successfully'
    });
  } catch (error) {
    next(error);
  }
};
