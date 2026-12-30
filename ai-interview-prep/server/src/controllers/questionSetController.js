import { MAX_SETS_PER_USER } from '../constants/questionSet.js';
import { QuestionSet } from '../models/QuestionSet.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Sirf logged-in user ka apna set. userId hamesha req.user se aata hai.
// Doosre ka set ho ya exist hi na kare, dono me same 404
const findOwnedSet = async (setId, userId) => {
  const questionSet = await QuestionSet.findOne({ _id: setId, userId });

  if (!questionSet) {
    throw new ApiError(404, 'Question set not found');
  }

  return questionSet;
};

export const createQuestionSet = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Quota check
  const existingCount = await QuestionSet.countDocuments({ userId });
  if (existingCount >= MAX_SETS_PER_USER) {
    throw new ApiError(
      400,
      `You can create up to ${MAX_SETS_PER_USER} question sets. Delete an old one to add a new one.`
    );
  }

  // userId aakhir me, taaki body se kuch bhi aaye, ye hamesha hamara hi rahe
  const questionSet = await QuestionSet.create({ ...req.body, userId });

  res.status(201).json({
    success: true,
    message: 'Question set created',
    data: { questionSet },
  });
});

export const listQuestionSets = asyncHandler(async (req, res) => {
  const sets = await QuestionSet.find({ userId: req.user._id })
    .sort({ updatedAt: -1 })
    .lean();

  // List me poore questions nahi, sirf ginti
  const questionSets = sets.map((set) => ({
    _id: set._id,
    title: set.title,
    technology: set.technology,
    experienceLevel: set.experienceLevel,
    questionCount: set.questions.length,
    createdAt: set.createdAt,
    updatedAt: set.updatedAt,
  }));

  res.status(200).json({
    success: true,
    data: { questionSets },
  });
});

export const getQuestionSet = asyncHandler(async (req, res) => {
  const questionSet = await findOwnedSet(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    data: { questionSet },
  });
});

export const updateQuestionSet = asyncHandler(async (req, res) => {
  const questionSet = await findOwnedSet(req.params.id, req.user._id);

  // Sirf wahi fields badlenge jo body me aaye (Zod ne baaki hata diye)
  questionSet.set(req.body);
  await questionSet.save();

  res.status(200).json({
    success: true,
    message: 'Question set updated',
    data: { questionSet },
  });
});

export const deleteQuestionSet = asyncHandler(async (req, res) => {
  const result = await QuestionSet.deleteOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (result.deletedCount === 0) {
    throw new ApiError(404, 'Question set not found');
  }

  res.status(200).json({
    success: true,
    message: 'Question set deleted',
  });
});
