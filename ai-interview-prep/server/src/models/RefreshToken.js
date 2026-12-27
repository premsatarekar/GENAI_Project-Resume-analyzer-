import mongoose from 'mongoose';

const refreshTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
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
    // null matlab abhi valid hai, date hai to band ho chuka hai
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// expiresAt ka time nikalte hi MongoDB document ko khud delete kar dega
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);