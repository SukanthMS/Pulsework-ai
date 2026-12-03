const express = require('express');
const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { uploadTaskAttachment } = require('../middleware/uploadMiddleware');
const {
  createTaskSchema,
  updateTaskSchema,
  validateBody,
  validateObjectId,
} = require('../middleware/validateMiddleware');

const router = express.Router();

// All task routes require an authenticated user
router.use(protect);

// CRUD routes for /api/tasks (supports optional 5 MB image upload as 'attachment')
router.post('/', uploadTaskAttachment, validateBody(createTaskSchema), createTask);
router.get('/', getAllTasks);
router.get('/:id', validateObjectId, getTaskById);
router.put(
  '/:id',
  validateObjectId,
  uploadTaskAttachment,
  validateBody(updateTaskSchema, { requireFieldUnlessFile: true }),
  updateTask
);
router.delete('/:id', validateObjectId, deleteTask);

module.exports = router;
