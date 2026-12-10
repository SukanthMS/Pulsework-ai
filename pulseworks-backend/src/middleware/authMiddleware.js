const jwt = require('jsonwebtoken');
const User = require('../models/User');

const AUTH_COOKIE_NAME = 'token';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const error = new Error('JWT_SECRET is not configured in .env.');
    error.statusCode = 500;
    throw error;
  }
  return secret;
}

// Create a signed JWT containing only the user ID
function signAuthToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function getCookieOptions() {
  const isProd =
    process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
  return {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    path: '/',
    maxAge: SEVEN_DAYS_MS,
  };
}

// Store JWT in an HttpOnly cookie so client-side JS cannot read it
function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
}

function clearAuthCookie(res) {
  const { maxAge: _maxAge, ...options } = getCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, options);
}

// Verify JWT string and load the corresponding user without password
async function verifyAuthToken(token) {
  if (!token) {
    const error = new Error('Not authenticated. Please log in.');
    error.statusCode = 401;
    throw error;
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret());
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      const authError = new Error('Invalid or expired session. Please log in again.');
      authError.statusCode = 401;
      throw authError;
    }
    throw err;
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    const error = new Error('User no longer exists.');
    error.statusCode = 401;
    throw error;
  }

  return user;
}

// Verify HttpOnly JWT cookie and attach the current user to req.user
async function protect(req, res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    req.user = await verifyAuthToken(token);
    return next();
  } catch (err) {
    if (err.statusCode === 401) {
      return res.status(401).json({ message: err.message });
    }
    return next(err);
  }
}

// Restrict access to specific user roles (e.g., requireRole('admin'))
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Forbidden: you do not have permission for this action.',
      });
    }
    return next();
  };
}

module.exports = {
  AUTH_COOKIE_NAME,
  signAuthToken,
  setAuthCookie,
  clearAuthCookie,
  verifyAuthToken,
  protect,
  requireRole,
};
