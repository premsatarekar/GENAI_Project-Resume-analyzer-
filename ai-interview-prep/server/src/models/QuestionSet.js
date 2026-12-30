import mongoose from 'mongoose';
import {
  ANSWER_SECTION_KEYS,
  DEFAULT_ANSWER_SECTIONS,
  EXPERIENCE_LEVELS,
  MAX_QUESTIONS_PER_SET,
} from '../constants/questionSet.js';

// Ek question. Mongoose isko apne aap _id dega
const questionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
    minlength: 5,
    maxlength: 500,
  },
});

const questionSetSchema = new mongoose.Schema(
  {
    // Tenant ID: ye set kis user ka hai
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    technology: {
      type: String,
      required: [true, 'Technology is required'],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    experienceLevel: {
      type: String,
      enum: EXPERIENCE_LEVELS,
      default: 'fresher',
    },
    questions: {
      type: [questionSchema],
      validate: {
        validator: (questions) =>
          questions.length >= 1 && questions.length <= MAX_QUESTIONS_PER_SET,
        message: `A set must have between 1 and ${MAX_QUESTIONS_PER_SET} questions`,
      },
    },
    answerSections: {
      type: [{ type: String, enum: ANSWER_SECTION_KEYS }],
      default: () => [...DEFAULT_ANSWER_SECTIONS],
    },
  },
  { timestamps: true }
);

// "Is user ke sets, naye pehle" wali query tez karne ke liye
questionSetSchema.index({ userId: 1, updatedAt: -1 });

questionSetSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const QuestionSet = mongoose.model('QuestionSet', questionSetSchema);
