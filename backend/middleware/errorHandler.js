export function errorHandler(error, req, res, next) {
  console.error(error.message);

  if (res.headersSent) return next(error);

  const statusCode = error.statusCode || 500;
  const message = statusCode === 500 ? 'Something went wrong. Please try again.' : error.message;
  res.status(statusCode).json({ message });
}
