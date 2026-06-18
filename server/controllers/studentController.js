const { query } = require('../config/db');
const AppError = require('../utils/AppError');

const mapStudentRow = (row) => {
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
    studentId: row.studentId,
    firstName: row.firstName,
    lastName: row.lastName,
    semester: row.semester,
    section: row.section,
    rollNo: row.rollNo,
    contactNo: row.contactNo,
    parentContact: row.parentContact,
    dob: row.dob,
    address: row.address,
    academicDetails: {
      tenthPercentage: 0,
      twelfthPercentage: 0,
      cgpa: Number(row.cgpa)
    }
  };
};

// @desc    Get all students (Admin, HOD, Faculty only)
// @route   GET /api/v1/students
// @access  Private
exports.getStudents = async (req, res, next) => {
  try {
    if (req.user.role === 'Student' || req.user.role === 'Guest') {
      return next(new AppError('Unauthorized access to list directory.', 403, 'UNAUTHORIZED_ACCESS'));
    }

    const { search, semester, section } = req.query;
    let queryText = `
      SELECT s.id AS "_id", s.user_id AS "user", s.student_id AS "studentId", 
             s.first_name AS "firstName", s.last_name AS "lastName", s.semester, s.section, 
             s.roll_no AS "rollNo", s.contact_no AS "contactNo", s.parent_contact AS "parentContact", 
             s.dob, s.address, s.cgpa, u.username, u.email, u.role, u.is_active AS "isActive"
      FROM student_profiles s 
      JOIN users u ON s.user_id = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (semester) {
      queryText += ` AND s.semester = $${paramIndex}`;
      params.push(Number(semester));
      paramIndex++;
    }

    if (section) {
      queryText += ` AND s.section = $${paramIndex}`;
      params.push(section.toUpperCase());
      paramIndex++;
    }

    if (search) {
      queryText += ` AND (s.student_id ILIKE $${paramIndex} OR s.first_name ILIKE $${paramIndex} OR s.last_name ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    const result = await query(queryText, params);
    const students = result.rows.map(mapStudentRow);

    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single student profile
// @route   GET /api/v1/students/:id
// @access  Private
exports.getStudent = async (req, res, next) => {
  try {
    const queryText = `
      SELECT s.id AS "_id", s.user_id AS "user", s.student_id AS "studentId", 
             s.first_name AS "firstName", s.last_name AS "lastName", s.semester, s.section, 
             s.roll_no AS "rollNo", s.contact_no AS "contactNo", s.parent_contact AS "parentContact", 
             s.dob, s.address, s.cgpa, u.username, u.email, u.role, u.is_active AS "isActive"
      FROM student_profiles s 
      JOIN users u ON s.user_id = u.id
      WHERE s.id = $1
    `;
    const result = await query(queryText, [req.params.id]);
    const student = result.rows[0];

    if (!student) {
      return next(new AppError('Student profile not found.', 404, 'PROFILE_NOT_FOUND'));
    }

    // Check ownership: Students can only view their own profile
    if (req.user.role === 'Student' && student.user.toString() !== req.user.id.toString()) {
      return next(new AppError('You can only view your own profile.', 403, 'UNAUTHORIZED_ACCESS'));
    }

    res.status(200).json({
      success: true,
      data: mapStudentRow(student)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create student profile (Admin/HOD only)
// @route   POST /api/v1/students
// @access  Private (Admin/HOD)
exports.createStudentProfile = async (req, res, next) => {
  try {
    const { userId, studentId, firstName, lastName, semester, section, rollNo, contactNo, parentContact, dob, address, academicDetails } = req.body;

    // Verify user exists and has Student role
    const userRes = await query('SELECT id, role FROM users WHERE id = $1', [userId]);
    const studentUser = userRes.rows[0];

    if (!studentUser) {
      return next(new AppError('Assigned user not found.', 404, 'USER_NOT_FOUND'));
    }

    if (studentUser.role !== 'Student') {
      return next(new AppError('Assigned user must have Student role.', 400, 'INVALID_USER_ROLE'));
    }

    // Check duplicate profile
    const existingRes = await query(
      'SELECT id FROM student_profiles WHERE user_id = $1 OR student_id = $2',
      [userId, studentId.toUpperCase()]
    );
    if (existingRes.rows.length > 0) {
      return next(new AppError('Student profile or ID (USN) already exists.', 400, 'PROFILE_EXISTS'));
    }

    const cgpaValue = academicDetails?.cgpa ? Number(academicDetails.cgpa) : 0;

    const newProfileRes = await query(
      `INSERT INTO student_profiles 
       (user_id, student_id, first_name, last_name, semester, section, roll_no, contact_no, parent_contact, dob, address, cgpa) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) 
       RETURNING id AS "_id", user_id AS "user", student_id AS "studentId", first_name AS "firstName", last_name AS "lastName", semester, section, roll_no AS "rollNo", contact_no AS "contactNo", parent_contact AS "parentContact", dob, address, cgpa`,
      [userId, studentId.toUpperCase(), firstName, lastName, Number(semester), section.toUpperCase(), Number(rollNo), contactNo, parentContact, dob || null, address, cgpaValue]
    );

    const profile = newProfileRes.rows[0];

    res.status(201).json({
      success: true,
      data: {
        ...profile,
        academicDetails: {
          tenthPercentage: 0,
          twelfthPercentage: 0,
          cgpa: Number(profile.cgpa)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student profile
// @route   PUT /api/v1/students/:id
// @access  Private (Admin/HOD or student owner)
exports.updateStudentProfile = async (req, res, next) => {
  try {
    const profileRes = await query('SELECT * FROM student_profiles WHERE id = $1', [req.params.id]);
    let profile = profileRes.rows[0];

    if (!profile) {
      return next(new AppError('Student profile not found.', 404, 'PROFILE_NOT_FOUND'));
    }

    const isOwner = profile.user_id.toString() === req.user.id.toString();
    const isAdminOrHOD = ['Super Admin', 'HOD'].includes(req.user.role);

    if (!isOwner && !isAdminOrHOD) {
      return next(new AppError('You are not authorized to update this profile.', 403, 'UNAUTHORIZED_ACCESS'));
    }

    // Prepare updated variables
    let uStudentId = profile.student_id;
    let uFirstName = profile.first_name;
    let uLastName = profile.last_name;
    let uSemester = profile.semester;
    let uSection = profile.section;
    let uRollNo = profile.roll_no;
    let uContactNo = profile.contact_no;
    let uParentContact = profile.parent_contact;
    let uDob = profile.dob;
    let uAddress = profile.address;
    let uCgpa = profile.cgpa;

    if (!isAdminOrHOD && isOwner) {
      // Student updates
      if (req.body.contactNo !== undefined) uContactNo = req.body.contactNo;
      if (req.body.parentContact !== undefined) uParentContact = req.body.parentContact;
      if (req.body.dob !== undefined) uDob = req.body.dob || null;
      if (req.body.address !== undefined) uAddress = req.body.address;
    } else {
      // Admin/HOD updates
      if (req.body.studentId !== undefined) uStudentId = req.body.studentId.toUpperCase();
      if (req.body.firstName !== undefined) uFirstName = req.body.firstName;
      if (req.body.lastName !== undefined) uLastName = req.body.lastName;
      if (req.body.semester !== undefined) uSemester = Number(req.body.semester);
      if (req.body.section !== undefined) uSection = req.body.section.toUpperCase();
      if (req.body.rollNo !== undefined) uRollNo = Number(req.body.rollNo);
      if (req.body.contactNo !== undefined) uContactNo = req.body.contactNo;
      if (req.body.parentContact !== undefined) uParentContact = req.body.parentContact;
      if (req.body.dob !== undefined) uDob = req.body.dob || null;
      if (req.body.address !== undefined) uAddress = req.body.address;
      if (req.body.academicDetails?.cgpa !== undefined) uCgpa = Number(req.body.academicDetails.cgpa);
    }

    const updateRes = await query(
      `UPDATE student_profiles SET 
       student_id = $1, first_name = $2, last_name = $3, semester = $4, section = $5, 
       roll_no = $6, contact_no = $7, parent_contact = $8, dob = $9, address = $10, cgpa = $11 
       WHERE id = $12 
       RETURNING id AS "_id", user_id AS "user", student_id AS "studentId", first_name AS "firstName", 
                 last_name AS "lastName", semester, section, roll_no AS "rollNo", contact_no AS "contactNo", 
                 parent_contact AS "parentContact", dob, address, cgpa`,
      [uStudentId, uFirstName, uLastName, uSemester, uSection, uRollNo, uContactNo, uParentContact, uDob, uAddress, uCgpa, req.params.id]
    );

    const updatedProfile = updateRes.rows[0];

    res.status(200).json({
      success: true,
      data: {
        ...updatedProfile,
        academicDetails: {
          tenthPercentage: 0,
          twelfthPercentage: 0,
          cgpa: Number(updatedProfile.cgpa)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete student profile
// @route   DELETE /api/v1/students/:id
// @access  Private (Admin/HOD)
exports.deleteStudentProfile = async (req, res, next) => {
  try {
    const profileRes = await query('SELECT id FROM student_profiles WHERE id = $1', [req.params.id]);
    const profile = profileRes.rows[0];

    if (!profile) {
      return next(new AppError('Student profile not found.', 404, 'PROFILE_NOT_FOUND'));
    }

    await query('DELETE FROM student_profiles WHERE id = $1', [req.params.id]);

    res.status(200).json({
      success: true,
      message: 'Student profile removed successfully'
    });
  } catch (error) {
    next(error);
  }
};
