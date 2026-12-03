const User = require('../models/User');

// POST /api/users - Create a new user (Admin only)
async function createUser(req, res, next) {
  try {
    const user = await User.create(req.body);
    return res.status(201).json(user);
  } catch (err) {
    return next(err);
  }
}

// GET /api/users - Fetch all users (Admin only, password excluded)
async function getAllUsers(_req, res, next) {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.status(200).json(users);
  } catch (err) {
    return next(err);
  }
}

// GET /api/users/:id - Fetch a single user by ID (Admin only, password excluded)
async function getUserById(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.status(200).json(user);
  } catch (err) {
    return next(err);
  }
}

// PUT /api/users/:id - Update a user's details or role (Admin only)
async function updateUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Use save() so password updates trigger the bcrypt pre-save hook
    Object.assign(user, req.body);
    await user.save();

    return res.status(200).json(user);
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/users/:id - Delete a user by ID (Admin only)
async function deleteUser(req, res, next) {
  try {
    const user = await User.findByIdAndDelete(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.status(200).json({ message: 'User deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
