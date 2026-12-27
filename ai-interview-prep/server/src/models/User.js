import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // same email do baar nahi ban sakta
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      // Sirf email/password wale users ke liye zaroori, Google users ke liye nahi
      required: function () {
        return this.authProvider === 'local';
      },
      select: false, // query me default se nahi aayega
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    googleId: {
      type: String,
      default: null,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    // Password badalne par badhta hai, purane access tokens turant bekaar ho jate hain
    tokenVersion: {
      type: Number,
      default: 0,
    },
    // Lagatar galat password ki ginti
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    // Is time tak account lock hai (null matlab lock nahi)
    lockUntil: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true } // createdAt aur updatedAt apne aap lag jayenge
);

// User ko JSON me bhejte waqt sensitive fields hata do
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    delete ret.tokenVersion;
    delete ret.failedLoginAttempts;
    delete ret.lockUntil;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);
