const { query } = require('../config/db');

// @desc    Get dashboard summary statistics
// @route   GET /api/v1/dashboard/stats
// @access  Public / Private
exports.getStats = async (req, res, next) => {
  try {
    const userRole = req.user ? req.user.role : 'Guest';

    const queries = [
      query('SELECT COUNT(*) FROM student_profiles'),
      query('SELECT COUNT(*) FROM faculty_profiles'),
      query('SELECT COUNT(*) FROM notices WHERE $1 = ANY(target_audience) OR \'Guest\' = ANY(target_audience)', [userRole]),
      query('SELECT COUNT(*) FROM syllabus')
    ];

    const results = await Promise.all(queries);

    const studentCount = parseInt(results[0].rows[0].count, 10);
    const facultyCount = parseInt(results[1].rows[0].count, 10);
    const noticeCount = parseInt(results[2].rows[0].count, 10);
    const syllabusCount = parseInt(results[3].rows[0].count, 10);

    res.status(200).json({
      success: true,
      data: {
        studentCount,
        facultyCount,
        noticeCount,
        syllabusCount
      }
    });
  } catch (error) {
    next(error);
  }
};
