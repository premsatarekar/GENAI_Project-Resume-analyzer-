import { rateLimit } from 'express-rate-limit';

// Login/register pe sakht limit: ek IP se 15 minute me sirf 10 attempts
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts, please try again after 15 minutes.',
  },
});
