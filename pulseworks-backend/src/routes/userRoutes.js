const express = require('express');
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const {
  createUserSchema,
  updateUserSchema,
  validateBody,
  validateObjectId,
} = require('../middleware/validateMiddleware');

const router = express.Router();

// CRUD routes for /api/users
router.post('/', validateBody(createUserSchema), createUser);
router.get('/', getAllUsers);
router.get('/:id', validateObjectId, getUserById);
router.put('/:id', validateObjectId, validateBody(updateUserSchema), updateUser);
router.delete('/:id', validateObjectId, deleteUser);

module.exports = router;
