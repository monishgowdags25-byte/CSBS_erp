const express = require('express');
const router = express.Router();
const {
  getStudents,
  getStudent,
  createStudentProfile,
  updateStudentProfile,
  deleteStudentProfile
} = require('../controllers/studentController');
const { authenticate, authorize } = require('../middlewares/auth');

// Protect all routes
router.use(authenticate);

router.get('/', getStudents);
router.get('/:id', getStudent);
router.put('/:id', updateStudentProfile);

// Restrict these to Super Admin and HOD roles
router.post('/', authorize('Super Admin', 'HOD'), createStudentProfile);
router.delete('/:id', authorize('Super Admin', 'HOD'), deleteStudentProfile);

module.exports = router;
