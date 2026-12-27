import { useCallback, useState } from 'react';

const getStorageKey = (userId) => `onboardingCompleted:${userId}`;

const readCompleted = (userId) => {
  try {
    return window.localStorage.getItem(getStorageKey(userId)) === 'true';
  } catch {
    return false;
  }
};

export const useOnboarding = (userId) => {
  const [isCompleted, setIsCompleted] = useState(() => readCompleted(userId));

  const complete = useCallback(() => {
    try {
      window.localStorage.setItem(getStorageKey(userId), 'true');
    } catch {
      // Storage available nahi, to guide sirf is session ke liye chhupega
    }
    setIsCompleted(true);
  }, [userId]);

  return { isCompleted, complete };
};
