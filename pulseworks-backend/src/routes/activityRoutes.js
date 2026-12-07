const express = require('express');
const { getRecentActivity } = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Authenticated route for initial workspace activity & chat history
router.get('/', protect, getRecentActivity);

module.exports = router;
