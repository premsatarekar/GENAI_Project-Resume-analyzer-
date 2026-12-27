import { User } from '../models/User.js';
import { verifyAccessToken } from '../services/tokenService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  // 1. Cookie me token hai?
  const token = req.cookies.accessToken;
  if (!token) {
    throw new ApiError(401, 'Please login to continue');
  }

  // 2. Token sahi hai aur expire nahi hua?
  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Session expired, please login again');
    }
    throw new ApiError(401, 'Invalid token, please login again');
  }

  // 3. User abhi bhi DB me hai?
  const user = await User.findById(decoded.userId);
  if (!user) {
    throw new ApiError(401, 'User no longer exists');
  }

  // 4. Password badalne ke baad ka purana token to nahi?
  if ((decoded.tokenVersion ?? 0) !== user.tokenVersion) {
    throw new ApiError(401, 'Session expired, please login again');
  }

  // 5. Aage ke controllers ke liye user attach kar do
  req.user = user;
  next();
});
