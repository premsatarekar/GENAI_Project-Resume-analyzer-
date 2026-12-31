import { rateLimit } from 'express-rate-limit';

// Login/register pe sakht limit: ek IP se 15 minute me sirf 10 attempts
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts, please try again after 15 minutes.',
  },
});

// Generate pe limit: ek IP se 15 minute me 30 requests
export const generateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many generate requests, please try again in a few minutes.',
  },
});
