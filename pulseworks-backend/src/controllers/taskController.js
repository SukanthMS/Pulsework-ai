const Task = require('../models/Task');
const { uploadImageToCloudinary } = require('../config/cloudinary');
const { emitWorkspaceActivity } = require('../socket');

// Admins can access all tasks; members can only access tasks they created
function canAccessTask(task, user) {
  if (user.role === 'admin') return true;
  const ownerId = task.createdBy?._id
    ? task.createdBy._id.toString()
    : task.createdBy.toString();
  return ownerId === user._id.toString();
}

// POST /api/tasks - Create a new task with an optional Cloudinary image attachment
async function createTask(req, res, next) {
  try {
    let attachmentUrl = '';
    if (req.file) {
      attachmentUrl = await uploadImageToCloudinary(req.file.buffer);
    }

    const task = await Task.create({
      ...req.body,
      attachmentUrl,
      createdBy: req.user._id,
    });

    await task.populate('createdBy', 'name email role');
    await emitWorkspaceActivity({
      action: 'task:created',
      message: `Created task "${task.title}" (${task.priority} priority)`,
      actor: req.user,
    });
    return res.status(201).json(task);
  } catch (err) {
    return next(err);
  }
}

// GET /api/tasks - Fetch all tasks (admin) or only own tasks (member)
async function getAllTasks(req, res, next) {
  try {
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
    const tasks = await Task.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (err) {
    return next(err);
  }
}

// GET /api/tasks/:id - Fetch a single task by ID (admin or owner)
async function getTaskById(req, res, next) {
  try {
    const task = await Task.findById(req.params.id).populate(
      'createdBy',
      'name email role'
    );
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    if (!canAccessTask(task, req.user)) {
      return res.status(403).json({ message: 'Forbidden: you cannot access this task.' });
    }
    return res.status(200).json(task);
  } catch (err) {
    return next(err);
  }
}

// PUT /api/tasks/:id - Update a task and optionally replace its image attachment
async function updateTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    if (!canAccessTask(task, req.user)) {
      return res.status(403).json({ message: 'Forbidden: you cannot update this task.' });
    }

    if (req.file) {
      task.attachmentUrl = await uploadImageToCloudinary(req.file.buffer);
    }

    Object.assign(task, req.body);
    await task.save();
    await task.populate('createdBy', 'name email role');
    await emitWorkspaceActivity({
      action: 'task:updated',
      message: `Updated task "${task.title}"`,
      actor: req.user,
    });

    return res.status(200).json(task);
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/tasks/:id - Delete a task by ID (admin or owner)
async function deleteTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    if (!canAccessTask(task, req.user)) {
      return res.status(403).json({ message: 'Forbidden: you cannot delete this task.' });
    }

    const taskTitle = task.title;
    await task.deleteOne();
    await emitWorkspaceActivity({
      action: 'task:deleted',
      message: `Deleted task "${taskTitle}"`,
      actor: req.user,
    });
    return res.status(200).json({ message: 'Task deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  canAccessTask,
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
