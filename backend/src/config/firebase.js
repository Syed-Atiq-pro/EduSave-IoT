// Initializes the Firebase Admin SDK once, using credentials from
// environment variables (never commit a service-account JSON file to git).
// Every other file that needs Firestore imports `db` from here.

import admin from 'firebase-admin';
import dotenv from 'dotenv';
import logger from '../utils/logger.js';

dotenv.config();

const requiredVars = ['FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY'];
const missing = requiredVars.filter((key) => !process.env[key]);

if (missing.length > 0) {
  logger.error(`Missing Firebase environment variables: ${missing.join(', ')}`);
  throw new Error(
    `Firebase config is incomplete. Missing: ${missing.join(', ')}. Check your .env file against .env.example.`
  );
}

// Private keys stored in .env files have their real newlines escaped as
// the literal characters \n. We convert them back before passing to
// Firebase, or the SDK will reject the key as malformed.
const privateKey = process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
  });
  logger.startup('Firebase Admin SDK initialized');
}

export const db = admin.firestore();
export const FieldValue = admin.firestore.FieldValue;
export default admin;
