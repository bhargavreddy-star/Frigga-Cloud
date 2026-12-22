const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler } = require('../utils/helpers');

/**
 * Protects private routes by verifying the Bearer JWT and attaching the current user to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    throw new Error('Not authorized. Please sign in to continue.');
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    res.status(401);
    throw new Error('Not authorized. Authentication token is missing.');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      res.status(401);
      throw new Error('Not authorized. User account no longer exists.');
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    if (error.name === 'TokenExpiredError') {
      throw new Error('Session expired. Please sign in again.');
    }
    throw new Error('Not authorized. Invalid authentication token.');
  }
});

module.exports = { protect };
