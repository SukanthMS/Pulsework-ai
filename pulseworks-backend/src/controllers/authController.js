const User = require('../models/User');
const {
  signAuthToken,
  setAuthCookie,
  clearAuthCookie,
} = require('../middleware/authMiddleware');

// POST /api/auth/register - Register a new member account and set HttpOnly JWT cookie
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    // Public registration always creates a member account
    const user = await User.create({
      name,
      email,
      password,
      role: 'member',
    });

    const token = signAuthToken(user._id);
    setAuthCookie(res, token);

    return res.status(201).json({ user });
  } catch (err) {
    return next(err);
  }
}

// POST /api/auth/login - Verify credentials and set HttpOnly JWT cookie
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signAuthToken(user._id);
    setAuthCookie(res, token);

    return res.status(200).json({ user });
  } catch (err) {
    return next(err);
  }
}

// POST /api/auth/logout - Clear the HttpOnly JWT cookie
function logout(_req, res) {
  clearAuthCookie(res);
  return res.status(200).json({ message: 'Logged out successfully.' });
}

// GET /api/auth/me - Return the currently authenticated user
function getMe(req, res) {
  return res.status(200).json({ user: req.user });
}

module.exports = {
  register,
  login,
  logout,
  getMe,
};
