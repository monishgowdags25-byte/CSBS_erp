const express = require('express');
const router = express.Router();
const {
  getNotices,
  getNotice,
  createNotice,
  updateNotice,
  deleteNotice
} = require('../controllers/noticeController');
const { authenticate, optionalAuthenticate, authorize } = require('../middlewares/auth');

router.get('/', optionalAuthenticate, getNotices);
router.get('/:id', optionalAuthenticate, getNotice);

// Protected routes
router.post('/', authenticate, authorize('Super Admin', 'HOD', 'Faculty'), createNotice);
router.put('/:id', authenticate, updateNotice);
router.delete('/:id', authenticate, deleteNotice);

module.exports = router;
