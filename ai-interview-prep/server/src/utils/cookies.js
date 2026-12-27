import { env } from '../config/env.js';
import {
  ACCESS_TOKEN_EXPIRY_SECONDS,
  REFRESH_TOKEN_EXPIRY_DAYS,
} from '../services/tokenService.js';

const isProduction = env.NODE_ENV === 'production';

const baseCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
};

// Access token cookie: har route pe jayegi
const accessCookieOptions = { ...baseCookieOptions, path: '/' };

// Refresh token cookie: sirf /api/auth ke routes pe jayegi
const refreshCookieOptions = { ...baseCookieOptions, path: '/api/auth' };

// Google state cookie: sirf google ke routes pe, aur lax (Google se wapas aate waqt chahiye)
const oauthStateCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  path: '/api/auth/google',
};

export const setAccessTokenCookie = (res, token) => {
  res.cookie('accessToken', token, {
    ...accessCookieOptions,
    maxAge: ACCESS_TOKEN_EXPIRY_SECONDS * 1000, // milliseconds me chahiye
  });
};

export const setRefreshTokenCookie = (res, token) => {
  res.cookie('refreshToken', token, {
    ...refreshCookieOptions,
    maxAge: REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
  });
};

export const setOAuthStateCookie = (res, state) => {
  res.cookie('oauthState', state, {
    ...oauthStateCookieOptions,
    maxAge: 10 * 60 * 1000, // 10 minute
  });
};

// Clear karte waqt wahi options chahiye jo set karte waqt the
export const clearAccessTokenCookie = (res) => {
  res.clearCookie('accessToken', accessCookieOptions);
};

export const clearRefreshTokenCookie = (res) => {
  res.clearCookie('refreshToken', refreshCookieOptions);
};

export const clearOAuthStateCookie = (res) => {
  res.clearCookie('oauthState', oauthStateCookieOptions);
};
