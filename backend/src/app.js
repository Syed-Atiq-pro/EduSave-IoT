// Configures the Express app itself: middleware, routes, and error
// handlers. server.js is responsible for actually starting the HTTP
// server and Socket.IO — this file just builds the `app` object so it
// can also be imported in tests without opening a real port.

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes.js';
import classroomRoutes from './routes/classroom.routes.js';
import energyRoutes from './routes/energy.routes.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';
import logger from './utils/logger.js';

dotenv.config();

const app = express();

// --- Security & core middleware ---
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// --- Request logging ---
// morgan handles the standard access-log format to the console; our
// own logger additionally records every request for custom log needs.
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use((req, res, next) => {
  logger.request(req);
  next();
});

// --- Rate limiting ---
// Protects login/register from brute-force attempts and protects the
// whole API from being hammered by a misbehaving ESP32 device.
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth attempts. Please try again later.' },
});

app.use('/api', generalLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// --- Health check ---
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'EduSave v2.0 backend is running.' });
});

// --- Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/classrooms', classroomRoutes);
app.use('/api/energy', energyRoutes);

// --- 404 + centralized error handling (must be last) ---
app.use(notFound);
app.use(errorHandler);

export default app;
