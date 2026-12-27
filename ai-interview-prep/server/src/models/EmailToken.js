import mongoose from 'mongoose';

export const EMAIL_TOKEN_TYPES = {
  EMAIL_VERIFICATION: 'emailVerification',
  PASSWORD_RESET: 'passwordReset',
};

const emailTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: Object.values(EMAIL_TOKEN_TYPES),
      required: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    // null matlab abhi use nahi hua, date hai to use ho chuka hai
    usedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// expiresAt nikalte hi MongoDB document ko khud delete kar dega
emailTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const EmailToken = mongoose.model('EmailToken', emailTokenSchema);