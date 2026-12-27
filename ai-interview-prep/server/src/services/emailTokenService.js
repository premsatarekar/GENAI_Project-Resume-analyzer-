import crypto from 'crypto';
import { EMAIL_TOKEN_TYPES, EmailToken } from '../models/EmailToken.js';
import { ApiError } from '../utils/ApiError.js';
import { hashToken } from './tokenService.js';

// Verification link 24 ghante valid, reset link 15 minute valid
const EXPIRY_MINUTES = {
  [EMAIL_TOKEN_TYPES.EMAIL_VERIFICATION]: 24 * 60,
  [EMAIL_TOKEN_TYPES.PASSWORD_RESET]: 15,
};

// Naya token banao, hash DB me save karo, asli token wapas do (mail me jayega)
export const createEmailToken = async (userId, type) => {
  // Pehle ke unused tokens band karo
  await EmailToken.updateMany(
    { userId, type, usedAt: null },
    { usedAt: new Date() }
  );

  const token = crypto.randomBytes(32).toString('hex');

  await EmailToken.create({
    userId,
    type,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + EXPIRY_MINUTES[type] * 60 * 1000),
  });

  return token;
};

// Token sahi, unused aur expire nahi hua ho to use mark karo aur userId do
export const consumeEmailToken = async (token, type) => {
  const storedToken = await EmailToken.findOneAndUpdate(
    {
      tokenHash: hashToken(token),
      type,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    },
    { usedAt: new Date() }
  );

  if (!storedToken) {
    throw new ApiError(400, 'Invalid or expired link');
  }

  return storedToken.userId;
};