import mongoose from 'mongoose';
import { ANSWER_STATUSES } from '../constants/answers.js';

const MAX_SECTION_CHARS = 4000;
const MAX_POINT_CHARS = 300;

// Answer ke sections. Sirf chune hue sections bharte hain, baaki khaali rehte hain
const sectionsSchema = new mongoose.Schema(
  {
    definition: { type: String, maxlength: MAX_SECTION_CHARS },
    simpleExplanation: { type: String, maxlength: MAX_SECTION_CHARS },
    howItWorks: { type: String, maxlength: MAX_SECTION_CHARS },
    codeExample: { type: String, maxlength: MAX_SECTION_CHARS },
    useCase: { type: String, maxlength: MAX_SECTION_CHARS },
    interviewPoints: {
      type: [{ type: String, maxlength: MAX_POINT_CHARS }],
      default: undefined,
    },
  },
  { _id: false }
);

const generatedAnswerSchema = new mongoose.Schema(
  {
    // Tenant ID: ye answer kis user ka hai
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    questionSetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'QuestionSet',
      required: true,
    },
    // QuestionSet ke andar wale question ki _id
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    // Generate karte waqt ka question text (baad me question badle to pata chale)
    questionText: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: Object.values(ANSWER_STATUSES),
      default: ANSWER_STATUSES.GENERATING,
    },
    sections: {
      type: sectionsSchema,
      default: undefined,
    },
    // User ne answer ko khud edit kiya?
    isEdited: {
      type: Boolean,
      default: false,
    },
    errorMessage: {
      type: String,
      default: null,
      maxlength: 300,
    },
    // 'generating' kab shuru hua (atke hue ko pehchanne ke liye)
    generationStartedAt: {
      type: Date,
      default: null,
    },
    aiModel: {
      type: String,
      default: null,
    },
    promptVersion: {
      type: Number,
      default: null,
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
  },
  { timestamps: true }
);

// Ek question ka ek hi answer document
generatedAnswerSchema.index(
  { questionSetId: 1, questionId: 1 },
  { unique: true }
);

// "Is user ke is set ke answers" wali query ke liye
generatedAnswerSchema.index({ userId: 1, questionSetId: 1 });

generatedAnswerSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const GeneratedAnswer = mongoose.model(
  'GeneratedAnswer',
  generatedAnswerSchema
);