const Activity = require('../models/Activity');

// GET /api/activity - Return recent workspace activity feed and chat messages
async function getRecentActivity(_req, res, next) {
  try {
    const items = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(60);

    return res.status(200).json({ items: items.reverse() });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getRecentActivity };
