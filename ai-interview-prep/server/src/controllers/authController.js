import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { EMAIL_TOKEN_TYPES } from '../models/EmailToken.js';
import { User } from '../models/User.js';
import {
  sendPasswordResetEmail,
  sendVerificationEmail,
} from '../services/emailService.js';
import {
  consumeEmailToken,
  createEmailToken,
} from '../services/emailTokenService.js';
import {
  generateState,
  getGoogleLoginUrl,
  getGoogleProfile,
} from '../services/googleAuthService.js';
import {
  createRefreshToken,
  revokeAllUserTokens,
  revokeRefreshToken,
  rotateRefreshToken,
  signAccessToken,
} from '../services/tokenService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  clearAccessTokenCookie,
  clearOAuthStateCookie,
  clearRefreshTokenCookie,
  setAccessTokenCookie,
  setOAuthStateCookie,
  setRefreshTokenCookie,
} from '../utils/cookies.js';

const SALT_ROUNDS = 12;

// Kitni galat attempts ke baad lock, aur kitne minute ke liye
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

// Token banao aur verification mail bhejo
const issueVerificationEmail = async (user) => {
  const token = await createEmailToken(
    user._id,
    EMAIL_TOKEN_TYPES.EMAIL_VERIFICATION
  );
  await sendVerificationEmail(user, token);
};

// Galat password ki ginti badhao, limit pe pahunche to account lock karo
const registerFailedLogin = async (user) => {
  const updated = await User.findByIdAndUpdate(
    user._id,
    { $inc: { failedLoginAttempts: 1 } },
    { new: true }
  );

  if (updated && updated.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          lockUntil: new Date(Date.now() + LOCK_MINUTES * 60 * 1000),
          failedLoginAttempts: 0, // lock khulne ke baad dobara 5 mauke
        },
      }
    );
  }
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // 1. Email pehle se hai kya?
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'Email already registered');
  }

  // 2. Password ka hash banao
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // 3. User save karo
  const user = await User.create({ name, email, passwordHash });

  // 4. Verification mail bhejo. Fail ho jaye to bhi account ban chuka hai
  try {
    await issueVerificationEmail(user);
  } catch (error) {
    console.error('Verification email failed:', error.message);
  }

  // 5. Response (passwordHash toJSON me hat jayega)
  res.status(201).json({
    success: true,
    message: 'Account created. Please check your email to verify your account.',
    data: { user },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // 1. User dhundo. passwordHash default me hidden hai, isliye +passwordHash
  const user = await User.findOne({ email }).select('+passwordHash');

  // 2. Account lock hai kya? Password check karne se pehle hi roko
  if (user && user.lockUntil && user.lockUntil > new Date()) {
    const minutesLeft = Math.ceil((user.lockUntil - new Date()) / 60000);
    throw new ApiError(
      429,
      `Too many failed attempts. Try again in ${minutesLeft} minute(s).`
    );
  }

  // 3. Password match karo (Google user ka passwordHash nahi hota)
  const isPasswordCorrect =
    user && user.passwordHash
      ? await bcrypt.compare(password, user.passwordHash)
      : false;

  // Email galat ho ya password galat, message same
  if (!isPasswordCorrect) {
    if (user) {
      await registerFailedLogin(user);
    }
    throw new ApiError(401, 'Invalid email or password');
  }

  // 4. Password sahi hai, to ginti aur lock saaf karo
  if (user.failedLoginAttempts > 0 || user.lockUntil) {
    await User.updateOne(
      { _id: user._id },
      { $set: { failedLoginAttempts: 0, lockUntil: null } }
    );
  }

  // 5. Email verify hui hai? (password sahi tha, to ab batana safe hai)
  if (!user.isEmailVerified) {
    throw new ApiError(
      403,
      'Please verify your email before logging in. Check your inbox.'
    );
  }

  // 6. Dono token banao aur cookies me daalo
  const accessToken = signAccessToken(user._id.toString(), user.tokenVersion);
  const refreshToken = await createRefreshToken(user._id);
  setAccessTokenCookie(res, accessToken);
  setRefreshTokenCookie(res, refreshToken);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: { user },
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;

  // Token sahi hai to userId milega, warna 400 error throw hoga
  const userId = await consumeEmailToken(
    token,
    EMAIL_TOKEN_TYPES.EMAIL_VERIFICATION
  );

  await User.findByIdAndUpdate(userId, { isEmailVerified: true });

  res.status(200).json({
    success: true,
    message: 'Email verified successfully. You can now login.',
  });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  // Sirf tab bhejo jab user ho, verified na ho aur email/password wala ho
  if (user && !user.isEmailVerified && user.authProvider === 'local') {
    try {
      await issueVerificationEmail(user);
    } catch (error) {
      console.error('Verification email failed:', error.message);
    }
  }

  // Hamesha same response, taaki email registered hai ya nahi ye pata na chale
  res.status(200).json({
    success: true,
    message:
      'If this email is registered and not verified, a verification link has been sent.',
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  // Sirf email/password wale user ko reset mail bhejo (Google user ka password nahi hota)
  if (user && user.authProvider === 'local') {
    try {
      const token = await createEmailToken(
        user._id,
        EMAIL_TOKEN_TYPES.PASSWORD_RESET
      );
      await sendPasswordResetEmail(user, token);
    } catch (error) {
      console.error('Password reset email failed:', error.message);
    }
  }

  // Hamesha same response, taaki email registered hai ya nahi ye pata na chale
  res.status(200).json({
    success: true,
    message:
      'If this email is registered, a password reset link has been sent.',
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;

  // 1. Token sahi aur unused hai? Nahi to 400 error throw hoga
  const userId = await consumeEmailToken(
    token,
    EMAIL_TOKEN_TYPES.PASSWORD_RESET
  );

  // 2. Naya password save karo, tokenVersion badhao (purane access tokens bekaar),
  // aur lock bhi hata do. Link email se khola gaya, to email ownership bhi sabit hui
  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  const user = await User.findByIdAndUpdate(userId, {
    $set: {
      passwordHash,
      isEmailVerified: true,
      failedLoginAttempts: 0,
      lockUntil: null,
    },
    $inc: { tokenVersion: 1 },
  });

  if (!user) {
    throw new ApiError(400, 'Invalid or expired link');
  }

  // 3. Saare purane sessions band karo (saare devices se logout)
  await revokeAllUserTokens(userId);

  // 4. Is browser ki cookies bhi hata do
  clearAccessTokenCookie(res);
  clearRefreshTokenCookie(res);

  res.status(200).json({
    success: true,
    message:
      'Password reset successfully. Please login with your new password.',
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // req.user me passwordHash nahi hota, isliye dobara +passwordHash ke saath lo
  const user = await User.findById(req.user._id).select('+passwordHash');

  // Google se bane user ka password hai hi nahi
  if (!user || !user.passwordHash) {
    throw new ApiError(
      400,
      'Your account uses Google login, so there is no password to change.'
    );
  }

  // Purana password sahi hai? (400 dete hain, 401 nahi, taaki frontend refresh loop me na jaye)
  const isCurrentCorrect = await bcrypt.compare(
    currentPassword,
    user.passwordHash
  );
  if (!isCurrentCorrect) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  // Naya password purane jaisa nahi hona chahiye
  const isSameAsOld = await bcrypt.compare(newPassword, user.passwordHash);
  if (isSameAsOld) {
    throw new ApiError(
      400,
      'New password must be different from the current password'
    );
  }

  // Naya password save karo aur tokenVersion badhao
  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await User.updateOne(
    { _id: user._id },
    { $set: { passwordHash }, $inc: { tokenVersion: 1 } }
  );

  // Saare devices ke sessions band, is device ke bhi. Dobara login karna padega
  await revokeAllUserTokens(user._id);
  clearAccessTokenCookie(res);
  clearRefreshTokenCookie(res);

  res.status(200).json({
    success: true,
    message: 'Password changed successfully. Please login again.',
  });
});

// Google login ka pehla step: state banao aur user ko Google pe bhejo
export const googleLogin = asyncHandler(async (req, res) => {
  const state = generateState();
  setOAuthStateCookie(res, state);
  res.redirect(getGoogleLoginUrl(state));
});

// Google login ka doosra step: Google yahan wapas bhejta hai
export const googleCallback = asyncHandler(async (req, res) => {
  const { code, state, error } = req.query;
  const savedState = req.cookies.oauthState;

  // State cookie ek baar ka kaam hai, padhte hi hata do
  clearOAuthStateCookie(res);

  const failureUrl = `${env.CLIENT_URL}/login?error=google_failed`;

  // User ne cancel kiya, ya state match nahi hui (shayad kisi ne chaal chali)
  if (
    error ||
    typeof code !== 'string' ||
    typeof state !== 'string' ||
    !savedState ||
    state !== savedState
  ) {
    return res.redirect(failureUrl);
  }

  try {
    // 1. Code ke badle Google se user ki profile lo
    const profile = await getGoogleProfile(code);

    // Google ne khud email verified nahi maani to aage mat badho
    if (!profile.emailVerified) {
      return res.redirect(failureUrl);
    }

    // 2. Pehle Google ID se user dhundo
    let user = await User.findOne({ googleId: profile.googleId });

    if (!user) {
      // 3. Nahi mila, to same email ka user dhundo
      user = await User.findOne({ email: profile.email });

      if (user) {
        if (user.isEmailVerified) {
          // Verified account me Google jod do, dono tareeke chalenge
          await User.updateOne(
            { _id: user._id },
            { $set: { googleId: profile.googleId } }
          );
        } else {
          // Unverified account: shayad kisi ne is email se bina malik bane register kiya.
          // Password hata do, purane tokens bekaar karo aur sessions band karo
          await User.updateOne(
            { _id: user._id },
            {
              $set: {
                googleId: profile.googleId,
                authProvider: 'google',
                isEmailVerified: true,
              },
              $unset: { passwordHash: 1 },
              $inc: { tokenVersion: 1 },
            }
          );
          await revokeAllUserTokens(user._id);
        }
      } else {
        // 4. Bilkul naya user
        user = await User.create({
          name: profile.name,
          email: profile.email,
          googleId: profile.googleId,
          authProvider: 'google',
          isEmailVerified: true,
        });
      }
    }

    // 5. Taaza copy lo, taaki tokenVersion sahi mile
    const freshUser = await User.findById(user._id);

    // 6. Normal login jaisi hi dono cookies
    const accessToken = signAccessToken(
      freshUser._id.toString(),
      freshUser.tokenVersion
    );
    const refreshToken = await createRefreshToken(freshUser._id);
    setAccessTokenCookie(res, accessToken);
    setRefreshTokenCookie(res, refreshToken);

    return res.redirect(`${env.CLIENT_URL}/dashboard`);
  } catch (err) {
    console.error('Google login failed:', err.message);
    return res.redirect(failureUrl);
  }
});

export const refresh = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies.refreshToken;
  if (!incomingToken) {
    throw new ApiError(401, 'Please login to continue');
  }

  try {
    // Purana token band, naya token milega
    const { userId, newToken } = await rotateRefreshToken(incomingToken);

    // User abhi bhi exist karta hai?
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(401, 'User no longer exists');
    }

    setAccessTokenCookie(res, signAccessToken(userId, user.tokenVersion));
    setRefreshTokenCookie(res, newToken);

    res.status(200).json({
      success: true,
      message: 'Session refreshed',
      data: { user },
    });
  } catch (error) {
    // Kuch bhi galat ho to browser se dono cookies hata do
    clearAccessTokenCookie(res);
    clearRefreshTokenCookie(res);
    throw error;
  }
});

export const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies.refreshToken;

  // DB me token band karo, tabhi logout asli hai
  if (incomingToken) {
    await revokeRefreshToken(incomingToken);
  }

  clearAccessTokenCookie(res);
  clearRefreshTokenCookie(res);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  // req.user requireAuth middleware ne set kiya hai
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});
