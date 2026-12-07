const express = require('express');
const {
  summarizeTaskById,
  summarizeTasks,
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');
const { aiRateLimiter } = require('../middleware/rateLimitMiddleware');
const {
  summarizeTasksSchema,
  validateBody,
  validateObjectId,
} = require('../middleware/validateMiddleware');

const router = express.Router();

// All AI proxy routes require an authenticated user and are rate-limited
router.use(protect, aiRateLimiter);

router.post('/summarize-task/:id', validateObjectId, summarizeTaskById);
router.post('/summarize-tasks', validateBody(summarizeTasksSchema), summarizeTasks);

module.exports = router;
