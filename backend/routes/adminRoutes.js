const express = require('express');

const { getDashboardSummary } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', protect, admin, getDashboardSummary);

module.exports = router;
