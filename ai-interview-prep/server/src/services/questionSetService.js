import { QuestionSet } from '../models/QuestionSet.js';
import { ApiError } from '../utils/ApiError.js';

export const findOwnedSet = async (setId, userId) => {
  const questionSet = await QuestionSet.findOne({ _id: setId, userId });

  if (!questionSet) {
    throw new ApiError(404, 'Question set not found');
  }

  return questionSet;
};