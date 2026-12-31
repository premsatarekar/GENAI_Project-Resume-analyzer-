import mongoose from 'mongoose';

const usageRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // UTC din, jaise '2026-12-31'
    day: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    // Aaj kitne answers reserve/generate hue
    answersGenerated: {
      type: Number,
      default: 0,
      min: 0,
    },
    inputTokens: {
      type: Number,
      default: 0,
      min: 0,
    },
    outputTokens: {
      type: Number,
      default: 0,
      min: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// Ek user ka ek din me ek hi record. Limit ka logic isi par tika hai
usageRecordSchema.index({ userId: 1, day: 1 }, { unique: true });

// expiresAt aate hi MongoDB record ko khud delete kar dega
usageRecordSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const UsageRecord = mongoose.model('UsageRecord', usageRecordSchema);