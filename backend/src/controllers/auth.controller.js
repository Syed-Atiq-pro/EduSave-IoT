import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess, ApiError } from '../utils/apiResponse.js';
import logger from '../utils/logger.js';
import {
  createUser,
  findUserByEmail,
  verifyPassword,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getUserById,
} from '../services/auth.service.js';

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const user = await createUser({ name, email, password, role });
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  logger.info(`New user registered: ${user.email}`);

  return sendSuccess(res, 201, 'Account created successfully.', {
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    accessToken,
    refreshToken,
  });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await findUserByEmail(email);
  if (!user) {
    logger.login(email, false);
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await verifyPassword(password, user.password);
  if (!isMatch) {
    logger.login(email, false);
    throw new ApiError(401, 'Invalid email or password.');
  }

  logger.login(email, true);

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  return sendSuccess(res, 200, 'Logged in successfully.', {
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    accessToken,
    refreshToken,
  });
});

// POST /api/auth/refresh
export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  const decoded = verifyRefreshToken(refreshToken);
  const user = await getUserById(decoded.id);

  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  return sendSuccess(res, 200, 'Token refreshed.', {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  });
});

// GET /api/auth/profile (protected)
export const getProfile = asyncHandler(async (req, res) => {
  // req.user was attached by the `protect` middleware
  return sendSuccess(res, 200, 'Profile fetched.', { user: req.user });
});
