// Sets up the Socket.IO server and exposes a single `getIO()` accessor
// so controllers/services can broadcast events (occupancy-update,
// energy-update) without needing to pass the `io` instance around
// through every function signature.

import { Server } from 'socket.io';
import logger from '../utils/logger.js';

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || '*',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    // Clients can join a "room" per classroom so they only receive
    // updates relevant to the classroom they're viewing.
    socket.on('join-classroom', (classroomId) => {
      socket.join(`classroom-${classroomId}`);
      logger.info(`Socket ${socket.id} joined room classroom-${classroomId}`);
    });

    socket.on('leave-classroom', (classroomId) => {
      socket.leave(`classroom-${classroomId}`);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  logger.startup('Socket.IO server initialized');
  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized. Call initSocket(server) first in server.js.');
  }
  return io;
};

// Convenience broadcast helpers used by controllers/services.
export const emitOccupancyUpdate = (classroomId, payload) => {
  if (!io) return;
  io.emit('occupancy-update', payload);
  io.to(`classroom-${classroomId}`).emit('occupancy-update', payload);
};

export const emitEnergyUpdate = (classroomId, payload) => {
  if (!io) return;
  io.emit('energy-update', payload);
  io.to(`classroom-${classroomId}`).emit('energy-update', payload);
};
