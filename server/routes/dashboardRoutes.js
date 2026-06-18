const express = require('express');
const router = express.Router();
const { getStats } = require('../controllers/dashboardController');
const { optionalAuthenticate } = require('../middlewares/auth');

router.get('/stats', optionalAuthenticate, getStats);

module.exports = router;
