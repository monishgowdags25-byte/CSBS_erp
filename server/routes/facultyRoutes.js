const express = require('express');
const router = express.Router();
const {
  getFaculty,
  getFacultyMember,
  createFacultyProfile,
  updateFacultyProfile,
  deleteFacultyProfile
} = require('../controllers/facultyController');
const { authenticate, authorize } = require('../middlewares/auth');

// Public access for directory listings
router.get('/', getFaculty);
router.get('/:id', getFacultyMember);

// Protected routes
router.post('/', authenticate, authorize('Super Admin', 'HOD'), createFacultyProfile);
router.put('/:id', authenticate, updateFacultyProfile);
router.delete('/:id', authenticate, authorize('Super Admin', 'HOD'), deleteFacultyProfile);

module.exports = router;
