import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import questionSetRoutes from './routes/questionSetRoutes.js';
import usageRoutes from './routes/usageRoutes.js';

const app = express();

// Security headers
app.use(helmet());

// Har API hit terminal me dikhao (method, url, status, time)
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Sirf hamare React app ko API call karne do, cookies ke saath
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

// JSON body padhna (10kb se badi body reject)
app.use(express.json({ limit: '10kb' }));

// Cookies padhna
app.use(cookieParser());

// Ek IP se 15 minute me max 100 requests
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests, please try again later.',
    },
  })
);

// default
app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'Default Server is running' });
});

// Server chal raha hai ya nahi, check karne ke liye
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/question-sets', questionSetRoutes);
app.use('/api/usage', usageRoutes);

// Ye dono hamesha sabse last me
app.use(notFound);
app.use(errorHandler);

export default app;
