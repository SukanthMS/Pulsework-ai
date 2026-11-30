const express = require('express');
const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const {
  createTaskSchema,
  updateTaskSchema,
  validateBody,
  validateObjectId,
} = require('../middleware/validateMiddleware');

const router = express.Router();

// CRUD routes for /api/tasks
router.post('/', validateBody(createTaskSchema), createTask);
router.get('/', getAllTasks);
router.get('/:id', validateObjectId, getTaskById);
router.put('/:id', validateObjectId, validateBody(updateTaskSchema), updateTask);
router.delete('/:id', validateObjectId, deleteTask);

module.exports = router;
