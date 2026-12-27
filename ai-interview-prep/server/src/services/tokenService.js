import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { ApiError } from '../utils/ApiError.js';

// ---------- Access token ----------

// Access token 15 minute tak valid rahega (seconds me)
export const ACCESS_TOKEN_EXPIRY_SECONDS = 15 * 60;

// Token banao, andar userId aur tokenVersion rakhte hain
export const signAccessToken = (userId, tokenVersion = 0) => {
  return jwt.sign({ userId, tokenVersion }, env.JWT_ACCESS_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRY_SECONDS,
  });
};

// Token sahi aur expire nahi hua to andar ka data milega, warna error throw hoga
export const verifyAccessToken = (token) => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
};

// ---------- Refresh token ----------

// Refresh token 7 din tak valid rahega
export const REFRESH_TOKEN_EXPIRY_DAYS = 7;

// Token ka SHA-256 hash. DB me hamesha hash rakhte hain, asli token nahi
export const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

// Naya refresh token banao, hash DB me save karo, asli token wapas do
export const createRefreshToken = async (userId) => {
  const token = crypto.randomBytes(64).toString('hex');

  await RefreshToken.create({
    userId,
    tokenHash: hashToken(token),
    expiresAt: new Date(
      Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000
    ),
  });

  return token;
};

// User ke saare refresh tokens band karo (saare devices se logout)
export const revokeAllUserTokens = async (userId) => {
  await RefreshToken.updateMany(
    { userId, revokedAt: null },
    { revokedAt: new Date() }
  );
};

// Sirf ek refresh token band karo (normal logout)
export const revokeRefreshToken = async (token) => {
  await RefreshToken.updateOne(
    { tokenHash: hashToken(token), revokedAt: null },
    { revokedAt: new Date() }
  );
};

// Purana token band karke naya do. Sahi token ho tabhi kaam karega
export const rotateRefreshToken = async (incomingToken) => {
  const tokenHash = hashToken(incomingToken);

  // Ek hi step me "valid hai to band kar do". Isse do requests ek saath aayein
  // to bhi sirf ek hi jeet sakti hai
  const storedToken = await RefreshToken.findOneAndUpdate(
    { tokenHash, revokedAt: null, expiresAt: { $gt: new Date() } },
    { revokedAt: new Date() }
  );

  if (!storedToken) {
    // Token mila par pehle se band tha, matlab kisi ne purana token dobara use kiya.
    // Chori ho sakta hai, isliye user ke saare tokens band kar do
    const reusedToken = await RefreshToken.findOne({ tokenHash });
    if (reusedToken && reusedToken.revokedAt) {
      await revokeAllUserTokens(reusedToken.userId);
    }
    throw new ApiError(401, 'Session expired, please login again');
  }

  const newToken = await createRefreshToken(storedToken.userId);

  return { userId: storedToken.userId.toString(), newToken };
};
