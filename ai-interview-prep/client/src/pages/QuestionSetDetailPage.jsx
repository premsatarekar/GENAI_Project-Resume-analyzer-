import { useMemo } from 'react';
import { FiRefreshCw, FiZap } from 'react-icons/fi';
import { Link, useParams } from 'react-router';
import AnswerCard from '../components/AnswerCard.jsx';
import UsageMeter from '../components/UsageMeter.jsx';
import { ANSWERS_TEXT } from '../data/answersText.js';
import { APP_TEXT } from '../data/appText.js';
import { useQuestionSetAnswers } from '../hooks/useQuestionSetAnswers.js';

const text = ANSWERS_TEXT;

const primaryButtonClass =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60 xs:w-auto';

const secondaryLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:w-auto';

function QuestionSetDetailContent({ setId }) {
  const {
    loadStatus,
    loadError,
    questionSet,
    answers,
    usage,
    isStarting,
    generate,
    reload,
  } = useQuestionSetAnswers(setId);

  const answerByQuestionId = useMemo(
    () => new Map(answers.map((answer) => [answer.questionId, answer])),
    [answers]
  );

  // Jinka answer nahi hai, fail hua hai ya question badal gaya hai
  const pendingIds = useMemo(() => {
    if (!questionSet) {
      return [];
    }

    return questionSet.questions
      .filter((question) => {
        const answer = answerByQuestionId.get(question._id);
        return !answer || answer.status === 'failed' || answer.isOutdated;
      })
      .map((question) => question._id);
  }, [questionSet, answerByQuestionId]);

  if (loadStatus === 'loading') {
    return (
      <p role="status" className="text-slate-600" aria-live="polite">
        {text.detail.loading}
      </p>
    );
  }

  if (loadStatus === 'notFound' || loadStatus === 'error') {
    const isNotFound = loadStatus === 'notFound';

    return (
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-sm xs:p-6">
        <h1 className="text-lg font-semibold">
          {isNotFound ? text.detail.notFoundTitle : text.detail.loadFailed}
        </h1>
        <p role="alert" className="mt-2 break-words text-sm text-slate-600">
          {loadError}
        </p>
        <div className="mt-5 flex flex-col gap-3 xs:flex-row">
          {!isNotFound && (
            <button type="button" onClick={reload} className={primaryButtonClass}>
              <FiRefreshCw aria-hidden="true" />
              {text.detail.retry}
            </button>
          )}
          <Link to="/question-sets" className={secondaryLinkClass}>
            {text.detail.back}
          </Link>
        </div>
      </section>
    );
  }

  const remaining = usage ? usage.remaining : null;
  const canGenerate = remaining === null || remaining > 0;
  const hasEnough = remaining === null || remaining >= pendingIds.length;
  const isBulkDisabled =
    isStarting || pendingIds.length === 0 || !hasEnough;

  let bulkLabel = text.generate.button(pendingIds.length);
  if (isStarting) {
    bulkLabel = text.generate.starting;
  } else if (pendingIds.length === 0) {
    bulkLabel = text.generate.allUpToDate;
  }

  let bulkHint = '';
  if (pendingIds.length > 0 && !hasEnough) {
    bulkHint =
      remaining === 0
        ? text.generate.limitReached
        : text.generate.notEnough(pendingIds.length, remaining);
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/question-sets"
          className="inline-flex min-h-11 items-center rounded-md text-sm font-medium text-slate-600 underline hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          {text.detail.back}
        </Link>

        <h1 className="mt-1 break-words text-xl font-semibold xs:text-2xl sm:text-3xl">
          {questionSet.title}
        </h1>

        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <span className="max-w-full break-words rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
            {questionSet.technology}
          </span>
          <span className="text-slate-600">
            {APP_TEXT.questionSets.experienceLevels[questionSet.experienceLevel]}
          </span>
        </div>
      </div>

      {usage && <UsageMeter usage={usage} />}

      <div>
        <div className="flex flex-col gap-3 xs:flex-row">
          <button
            type="button"
            onClick={() => generate(pendingIds)}
            disabled={isBulkDisabled}
            className={primaryButtonClass}
          >
            <FiZap aria-hidden="true" />
            {bulkLabel}
          </button>
          <Link
            to={`/question-sets/${setId}/edit`}
            className={secondaryLinkClass}
          >
            {text.detail.edit}
          </Link>
        </div>

        {bulkHint && (
          <p role="status" className="mt-2 text-sm text-amber-800">
            {bulkHint}
          </p>
        )}
      </div>

      <section aria-labelledby="answers-heading" className="space-y-4">
        <h2 id="answers-heading" className="text-lg font-semibold">
          {text.detail.questionsHeading}
        </h2>

        {questionSet.questions.map((question, index) => (
          <AnswerCard
            key={question._id}
            number={index + 1}
            question={question}
            answer={answerByQuestionId.get(question._id)}
            isBusy={isStarting}
            canGenerate={canGenerate}
            onGenerate={(questionId) => generate([questionId])}
          />
        ))}
      </section>

      <p className="text-xs text-slate-500">{text.detail.disclaimer}</p>
    </div>
  );
}

function QuestionSetDetailPage() {
  const { id } = useParams();

  return <QuestionSetDetailContent key={id} setId={id} />;
}

export default QuestionSetDetailPage;