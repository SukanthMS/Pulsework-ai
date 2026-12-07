const Task = require('../models/Task');
const { canAccessTask } = require('./taskController');
const { generateTaskSummary, generateTasksDigest } = require('../config/ai');
const { emitWorkspaceActivity } = require('../socket');

// POST /api/ai/summarize-task/:id - Summarize one task via backend AI proxy and save it
async function summarizeTaskById(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    if (!canAccessTask(task, req.user)) {
      return res.status(403).json({
        message: 'Forbidden: you cannot summarize this task.',
      });
    }

    const summary = await generateTaskSummary(task);
    task.aiSummary = summary.slice(0, 1000);
    await task.save();
    await task.populate('createdBy', 'name email role');
    await emitWorkspaceActivity({
      action: 'ai:summarized',
      message: `Generated AI summary for "${task.title}"`,
      actor: req.user,
    });

    return res.status(200).json({
      summary: task.aiSummary,
      task,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/ai/summarize-tasks - Summarize visible tasks (admin: all, member: own)
async function summarizeTasks(req, res, next) {
  try {
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    if (req.body.taskIds?.length) {
      filter._id = { $in: req.body.taskIds };
    }

    const tasks = await Task.find(filter).sort({ dueDate: 1 }).limit(50);
    if (tasks.length === 0) {
      return res.status(400).json({ message: 'No tasks available to summarize.' });
    }

    const summary = await generateTasksDigest(tasks);
    await emitWorkspaceActivity({
      action: 'ai:summarized',
      message: `Generated AI workspace digest across ${tasks.length} task(s)`,
      actor: req.user,
    });
    return res.status(200).json({
      summary,
      taskCount: tasks.length,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  summarizeTaskById,
  summarizeTasks,
};
