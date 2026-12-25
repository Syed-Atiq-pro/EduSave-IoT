// Protects private routes by verifying the JWT sent in the
// Authorization header (format: "Bearer <token>"). On success it
// attaches the decoded payload to req.user so downstream controllers
// know who is making the request.

import jwt from 'jsonwebtoken';
import { sendError } from '../utils/apiResponse.js';
import { db } from '../config/firebase.js';
import { COLLECTIONS } from '../utils/constants.js';

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 401, 'Not authorized. No token provided.');
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return sendError(res, 401, 'Token expired. Please log in again.');
      }
      return sendError(res, 401, 'Invalid token.');
    }

    // Confirm the user still exists (handles the case where an account
    // was deleted after the token was issued).
    const userDoc = await db.collection(COLLECTIONS.USERS).doc(decoded.id).get();
    if (!userDoc.exists) {
      return sendError(res, 401, 'User belonging to this token no longer exists.');
    }

    req.user = { id: userDoc.id, ...userDoc.data() };
    delete req.user.password;

    next();
  } catch (err) {
    next(err);
  }
};

// Optional role-based guard, e.g. router.delete('/x', protect, restrictTo('admin'), ...)
export const restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(res, 403, 'You do not have permission to perform this action.');
    }
    next();
  };
};
