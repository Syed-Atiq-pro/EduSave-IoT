// Entry point: creates the raw HTTP server (so both Express and
// Socket.IO can share the same port), attaches Socket.IO, and starts
// listening. Keeping this separate from app.js means app.js can be
// imported by test files without ever binding to a port.

import http from 'http';
import dotenv from 'dotenv';
import app from './src/app.js';
import { initSocket } from './src/config/socket.js';
import { attachProcessSafetyNets } from './src/middleware/error.middleware.js';
import logger from './src/utils/logger.js';

dotenv.config();
attachProcessSafetyNets();

const PORT = process.env.PORT || 5000;

const httpServer = http.createServer(app);

// Attach Socket.IO to the same server/port as the REST API.
initSocket(httpServer);

httpServer.listen(PORT, () => {
  logger.startup(`EduSave v2.0 backend running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  logger.startup(`Health check: http://localhost:${PORT}/health`);
});
