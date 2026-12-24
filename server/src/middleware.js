
import jwt from 'jsonwebtoken';
import { User } from './models.js';

// Create errors with an HTTP status code
export const fail = (status, message) =>
  Object.assign(new Error(message), { status });

// Authentication middleware
export async function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');

  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw fail(401, 'Please log in');
  }

  req.user = await User.findById(payload.id);

  if (!req.user) {
    throw fail(401, 'Please log in');
  }

  next();
}

// Centralized error handler
export function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid value or id' });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      message: 'Email already registered'
    });
  }

  const status = err.status || 500;

  if (status === 500) console.error(err);

  res.status(status).json({
    message: status === 500
      ? 'Something went wrong'
      : err.message
  });
}
