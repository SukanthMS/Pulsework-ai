const Task = require('../models/Task');
const User = require('../models/User');

// POST /api/tasks - Create a new task
async function createTask(req, res, next) {
  try {
    // Confirm the referenced user exists before creating the task
    const userExists = await User.exists({ _id: req.body.createdBy });
    if (!userExists) {
      return res.status(404).json({ message: 'Creator user not found.' });
    }

    const task = await Task.create(req.body);
    return res.status(201).json(task);
  } catch (err) {
    return next(err);
  }
}

// GET /api/tasks - Fetch all tasks with basic creator info
async function getAllTasks(_req, res, next) {
  try {
    const tasks = await Task.find()
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (err) {
    return next(err);
  }
}

// GET /api/tasks/:id - Fetch a single task by ID
async function getTaskById(req, res, next) {
  try {
    const task = await Task.findById(req.params.id).populate(
      'createdBy',
      'name email role'
    );
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    return res.status(200).json(task);
  } catch (err) {
    return next(err);
  }
}

// PUT /api/tasks/:id - Update allowed fields of a task
async function updateTask(req, res, next) {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('createdBy', 'name email role');

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    return res.status(200).json(task);
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/tasks/:id - Delete a task by ID
async function deleteTask(req, res, next) {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    return res.status(200).json({ message: 'Task deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
