// Wraps an async Express route handler so any thrown error / rejected
// promise is automatically passed to next(err) instead of crashing the
// server. This means controllers never need try/catch blocks themselves.
//
// Usage:
//   router.get('/x', asyncHandler(async (req, res) => { ... }))

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
