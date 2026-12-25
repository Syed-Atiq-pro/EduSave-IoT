// All direct Firestore reads/writes for "users" live here. Controllers
// call these functions instead of touching `db` directly — this keeps
// the data-access logic reusable and testable in one place.

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { db, FieldValue } from '../config/firebase.js';
import { COLLECTIONS, USER_ROLES } from '../utils/constants.js';
import { ApiError } from '../utils/apiResponse.js';

const SALT_ROUNDS = 12;

export const findUserByEmail = async (email) => {
  const snapshot = await db
    .collection(COLLECTIONS.USERS)
    .where('email', '==', email.toLowerCase())
    .limit(1)
    .get();

  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() };
};

export const createUser = async ({ name, email, password, role }) => {
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const userId = uuidv4();

  const userData = {
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    role: role || USER_ROLES.TEACHER,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  await db.collection(COLLECTIONS.USERS).doc(userId).set(userData);

  const { password: _pw, ...safeUser } = userData;
  return { id: userId, ...safeUser };
};

export const verifyPassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

export const generateAccessToken = (user) => {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};

export const generateRefreshToken = (user) => {
  return jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
};

export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token. Please log in again.');
  }
};

export const getUserById = async (id) => {
  const doc = await db.collection(COLLECTIONS.USERS).doc(id).get();
  if (!doc.exists) throw new ApiError(404, 'User not found.');
  const { password, ...safeUser } = doc.data();
  return { id: doc.id, ...safeUser };
};
