const express = require('express');
const router = express.Router();
const { login, logout, refresh, getMe, register } = require('../controllers/authController');
const { authenticate, authorize } = require('../middlewares/auth');

router.post('/login', login);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.get('/me', authenticate, getMe);

// Admin / HOD only
router.post('/register', authenticate, authorize('Super Admin', 'HOD'), register);

module.exports = router;
