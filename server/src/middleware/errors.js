export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, req, res, _next) {
  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : err.status || 500;
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({
    error: err.message || 'internal server error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
}

/** Write endpoints are gated by a shared secret rather than full auth. */
export function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_KEY;
  if (!expected) {
    res.status(503);
    return next(new Error('ADMIN_KEY is not configured on the server'));
  }
  const supplied = req.get('x-admin-key');
  if (supplied !== expected) {
    res.status(401);
    return next(new Error('invalid or missing x-admin-key header'));
  }
  next();
}

/** Wraps async handlers so rejected promises reach the error handler. */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
