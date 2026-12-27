import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env.js';

const client = new OAuth2Client(
  env.GOOGLE_CLIENT_ID,
  env.GOOGLE_CLIENT_SECRET,
  env.GOOGLE_CALLBACK_URL
);

// Random string, CSRF se bachne ke liye
export const generateState = () => crypto.randomBytes(32).toString('hex');

// Google ke login page ka link
export const getGoogleLoginUrl = (state) => {
  return client.generateAuthUrl({
    scope: ['openid', 'email', 'profile'],
    state,
    prompt: 'select_account', // har baar account chunne ka option
  });
};

// Google ka code do, user ki profile lo
export const getGoogleProfile = async (code) => {
  const { tokens } = await client.getToken(code);

  // Check: token asli Google ka hai aur hamari app ke liye hai
  const ticket = await client.verifyIdToken({
    idToken: tokens.id_token,
    audience: env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();

  const rawName = (payload.name || payload.email.split('@')[0]).trim();

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    emailVerified: payload.email_verified === true,
    name: rawName.length >= 2 ? rawName.slice(0, 50) : 'User',
  };
};