import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiRefreshCw } from 'react-icons/fi';
import { Link } from 'react-router';
import { questionSetApi } from '../api/questionSetApi.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import QuestionSetCard from '../components/QuestionSetCard.jsx';
import { MAX_SETS_PER_USER } from '../constants/questionSet.js';
import { APP_TEXT } from '../data/appText.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

const text = APP_TEXT.questionSets;

const primaryLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:w-auto';

function QuestionSetsPage() {
  // status teen me se ek: 'loading' | 'success' | 'error'
  const [status, setStatus] = useState('loading');
  const [questionSets, setQuestionSets] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [setToDelete, setSetToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadQuestionSets = useCallback(async (signal) => {
    try {
      const response = await questionSetApi.list({ signal });
      setQuestionSets(response.data.data.questionSets);
      setStatus('success');
    } catch (error) {
      // Page chhodne par request cancel hui, to kuch mat dikhao
      if (error.code === 'ERR_CANCELED') {
        return;
      }
      setErrorMessage(getErrorMessage(error, text.loadFailed));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadQuestionSets(controller.signal);
    return () => controller.abort();
  }, [loadQuestionSets]);

  const handleRetry = () => {
    setStatus('loading');
    loadQuestionSets();
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await questionSetApi.remove(setToDelete._id);
      setQuestionSets((previous) =>
        previous.filter((item) => item._id !== setToDelete._id)
      );
      toast.success(text.deleteSuccess);
    } catch (error) {
      toast.error(getErrorMessage(error, text.deleteFailed));
    } finally {
      setIsDeleting(false);
      setSetToDelete(null);
    }
  };

  const isLimitReached = questionSets.length >= MAX_SETS_PER_USER;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xs:flex-row xs:items-start xs:justify-between">
        <div>
          <h1 className="text-xl font-semibold xs:text-2xl sm:text-3xl">
            {text.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            {text.subtitle}
          </p>
          {status === 'success' && (
            <p className="mt-1 text-xs text-slate-500">
              {text.setsUsed(questionSets.length, MAX_SETS_PER_USER)}
            </p>
          )}
        </div>

        {status === 'success' && !isLimitReached && (
          <Link to="/question-sets/new" className={primaryLinkClass}>
            <FiPlus aria-hidden="true" />
            {text.newButton}
          </Link>
        )}
      </div>

      {status === 'success' && isLimitReached && (
        <p
          role="status"
          className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
        >
          {text.limitReached(MAX_SETS_PER_USER)}
        </p>
      )}

      {status === 'loading' && (
        <p
          role="status"
          className="flex items-center gap-2 text-slate-700"
          aria-live="polite"
        >
          <FiRefreshCw
            className="shrink-0 animate-spin text-slate-500"
            aria-hidden="true"
          />
          {text.loading}
        </p>
      )}

      {status === 'error' && (
        <section className="rounded-lg border border-red-200 bg-white p-5 xs:p-6">
          <h2 className="text-lg font-semibold text-red-700">
            {text.loadFailed}
          </h2>
          <p role="alert" className="mt-1 break-words text-sm text-slate-600">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:w-auto"
          >
            <FiRefreshCw aria-hidden="true" />
            {text.retry}
          </button>
        </section>
      )}

      {status === 'success' && questionSets.length === 0 && (
        <section className="rounded-lg border border-dashed border-slate-300 bg-white p-5 text-center xs:p-6 sm:p-8">
          <h2 className="text-lg font-semibold">{text.emptyTitle}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {text.emptyBody}
          </p>
          <div className="mt-5 flex justify-center">
            <Link to="/question-sets/new" className={primaryLinkClass}>
              <FiPlus aria-hidden="true" />
              {text.newButton}
            </Link>
          </div>
        </section>
      )}

      {status === 'success' && questionSets.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {questionSets.map((questionSet) => (
            <QuestionSetCard
              key={questionSet._id}
              questionSet={questionSet}
              onDelete={setSetToDelete}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(setToDelete)}
        title={text.deleteTitle}
        description={setToDelete ? text.deleteDescription(setToDelete.title) : ''}
        confirmLabel={text.deleteConfirm}
        loadingLabel={text.deleting}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setSetToDelete(null)}
      />
    </div>
  );
}

export default QuestionSetsPage;