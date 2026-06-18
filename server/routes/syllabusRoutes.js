const express = require('express');
const router = express.Router();
const {
  getSyllabi,
  getSyllabus,
  createSyllabus,
  updateSyllabus,
  deleteSyllabus
} = require('../controllers/syllabusController');
const { authenticate, authorize } = require('../middlewares/auth');
const { upload } = require('../utils/upload');

router.get('/', getSyllabi);
router.get('/:id', getSyllabus);

// Protected routes (Admin, HOD only for syllabus changes)
router.post('/', authenticate, authorize('Super Admin', 'HOD'), upload.single('file'), createSyllabus);
router.put('/:id', authenticate, authorize('Super Admin', 'HOD'), upload.single('file'), updateSyllabus);
router.delete('/:id', authenticate, authorize('Super Admin', 'HOD'), deleteSyllabus);

module.exports = router;
