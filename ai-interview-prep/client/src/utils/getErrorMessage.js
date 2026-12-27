import { APP_TEXT } from '../data/appText.js';

export const getErrorMessage = (error, fallback) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  // Server se jawab hi nahi aaya (backend band, internet nahi, timeout)
  if (!error.response) {
    return APP_TEXT.common.networkError;
  }

  return fallback;
};
