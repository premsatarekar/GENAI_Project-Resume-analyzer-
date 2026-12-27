import { z } from 'zod';

// Password ke rules ek hi jagah, register, reset aur change sab yahi use karte hain
const passwordRules = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(64, 'Password must be at most 64 characters')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[0-9]/, 'Password must contain a number');

const emailRules = z
  .string({ required_error: 'Email is required' })
  .trim()
  .toLowerCase()
  .email('Enter a valid email');

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be at most 50 characters'),

  email: emailRules,

  password: passwordRules,
});

export const loginSchema = z.object({
  email: emailRules,

  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required'),
});

export const verifyEmailSchema = z.object({
  token: z
    .string({ required_error: 'Token is required' })
    .trim()
    .min(1, 'Token is required'),
});

export const resendVerificationSchema = z.object({
  email: emailRules,
});

export const forgotPasswordSchema = z.object({
  email: emailRules,
});

export const resetPasswordSchema = z.object({
  token: z
    .string({ required_error: 'Token is required' })
    .trim()
    .min(1, 'Token is required'),

  newPassword: passwordRules,
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string({ required_error: 'Current password is required' })
    .min(1, 'Current password is required'),

  newPassword: passwordRules,
});
