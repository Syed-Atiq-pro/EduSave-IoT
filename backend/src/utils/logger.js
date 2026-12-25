// Simple, dependency-free logger.
// Logs to the console with timestamps and level tags so Render/Railway/PM2
// log viewers all read it cleanly. Swap this out for Winston/Pino later
// without touching any other file, since every other file only imports
// this module's exported functions.

const timestamp = () => new Date().toISOString();

const logger = {
  info: (message, meta = {}) => {
    console.log(`[INFO] ${timestamp()} - ${message}`, Object.keys(meta).length ? meta : '');
  },
  warn: (message, meta = {}) => {
    console.warn(`[WARN] ${timestamp()} - ${message}`, Object.keys(meta).length ? meta : '');
  },
  error: (message, meta = {}) => {
    console.error(`[ERROR] ${timestamp()} - ${message}`, Object.keys(meta).length ? meta : '');
  },
  request: (req) => {
    console.log(`[REQUEST] ${timestamp()} - ${req.method} ${req.originalUrl} - IP: ${req.ip}`);
  },
  login: (email, success) => {
    const status = success ? 'SUCCESS' : 'FAILED';
    console.log(`[LOGIN-${status}] ${timestamp()} - ${email}`);
  },
  startup: (message) => {
    console.log(`[STARTUP] ${timestamp()} - ${message}`);
  },
};

export default logger;
