import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { answerApi } from '../api/answerApi.js';
import { questionSetApi } from '../api/questionSetApi.js';
import { ANSWERS_TEXT } from '../data/answersText.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

const POLL_INTERVAL_MS = 2500;

export const useQuestionSetAnswers = (setId) => {
  // 'loading' | 'ready' | 'notFound' | 'error'
  const [loadStatus, setLoadStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [questionSet, setQuestionSet] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [usage, setUsage] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const isActiveRef = useRef(true);
  const isFetchingRef = useRef(false);

  // Answers aur usage dono taaza karo
  const loadProgress = useCallback(async () => {
    const [answersResponse, usageResponse] = await Promise.all([
      answerApi.list(setId),
      answerApi.usage(),
    ]);

    if (isActiveRef.current) {
      setAnswers(answersResponse.data.data.answers);
      setUsage(usageResponse.data.data.usage);
    }
  }, [setId]);

  // Polling ke liye: pichla poll chal raha ho to naya mat shuru karo
  const pollProgress = useCallback(async () => {
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;
    try {
      await loadProgress();
    } catch {
      // Polling me galti ho to chup raho, agli baar phir koshish hogi
    } finally {
      isFetchingRef.current = false;
    }
  }, [loadProgress]);

  // Page khulte hi set, answers aur usage laao
  useEffect(() => {
    isActiveRef.current = true;
    const controller = new AbortController();
    const { signal } = controller;

    const load = async () => {
      try {
        const [setResponse, answersResponse, usageResponse] = await Promise.all([
          questionSetApi.get(setId, { signal }),
          answerApi.list(setId, { signal }),
          // Usage na aaye to bhi page chalna chahiye
          answerApi.usage({ signal }).catch(() => null),
        ]);

        if (signal.aborted) {
          return;
        }

        setQuestionSet(setResponse.data.data.questionSet);
        setAnswers(answersResponse.data.data.answers);
        setUsage(usageResponse ? usageResponse.data.data.usage : null);
        setLoadStatus('ready');
      } catch (error) {
        if (error.code === 'ERR_CANCELED') {
          return;
        }
        setLoadError(
          getErrorMessage(error, ANSWERS_TEXT.detail.loadFailed)
        );
        setLoadStatus(error.response?.status === 404 ? 'notFound' : 'error');
      }
    };

    load();

    return () => {
      isActiveRef.current = false;
      controller.abort();
    };
  }, [setId, reloadKey]);

  const generatingCount = answers.filter(
    (answer) => answer.status === 'generating'
  ).length;

  // Jab tak koi answer generating hai, har 2.5 second me poochte raho
  useEffect(() => {
    if (generatingCount === 0) {
      return undefined;
    }

    const interval = setInterval(pollProgress, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [generatingCount, pollProgress]);

  const reload = useCallback(() => {
    setLoadStatus('loading');
    setReloadKey((previous) => previous + 1);
  }, []);

  const generate = useCallback(
    async (questionIds) => {
      setIsStarting(true);
      try {
        const response = await answerApi.generate(setId, { questionIds });
        const { started, skipped } = response.data.data;

        toast.success(ANSWERS_TEXT.generate.started(started.length));
        if (skipped.length > 0) {
          toast(ANSWERS_TEXT.generate.someBusy(skipped.length));
        }
      } catch (error) {
        toast.error(getErrorMessage(error, ANSWERS_TEXT.generate.failed));
      } finally {
        // Success ho ya fail, screen ko server ki taaza halat dikhao
        await loadProgress().catch(() => null);
        setIsStarting(false);
      }
    },
    [setId, loadProgress]
  );

  return {
    loadStatus,
    loadError,
    questionSet,
    answers,
    usage,
    isStarting,
    generatingCount,
    generate,
    reload,
  };
};