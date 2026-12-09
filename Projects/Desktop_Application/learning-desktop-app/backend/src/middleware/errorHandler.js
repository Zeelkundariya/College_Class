export const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  // Default error format as requested in specs
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: {
      code: err.code || 'SERVER_ERROR',
      message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : message
    }
  });
};
