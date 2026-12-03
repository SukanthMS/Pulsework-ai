const express = require('express');
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const { protect, requireRole } = require('../middleware/authMiddleware');
const {
  createUserSchema,
  updateUserSchema,
  validateBody,
  validateObjectId,
} = require('../middleware/validateMiddleware');

const router = express.Router();

// Admin-only CRUD routes for /api/users
router.use(protect, requireRole('admin'));

router.post('/', validateBody(createUserSchema), createUser);
router.get('/', getAllUsers);
router.get('/:id', validateObjectId, getUserById);
router.put('/:id', validateObjectId, validateBody(updateUserSchema), updateUser);
router.delete('/:id', validateObjectId, deleteUser);

module.exports = router;
