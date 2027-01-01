import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi';
import { ANSWERS_TEXT } from '../data/answersText.js';
import AnswerSections from './AnswerSections.jsx';

const text = ANSWERS_TEXT.card;

const actionButtonClass =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60 xs:w-auto';

function AnswerCard({
  number,
  question,
  answer,
  isBusy,
  canGenerate,
  onGenerate,
}) {
  const status = answer?.status ?? 'none';
  const isGenerating = status === 'generating';
  const hasSections = Boolean(answer?.sections);
  const titleId = `question-title-${question._id}`;

  let actionLabel = text.generate;
  if (status === 'failed') {
    actionLabel = text.retry;
  } else if (hasSections) {
    actionLabel = text.regenerate;
  }

  return (
    <article
      aria-labelledby={titleId}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm xs:p-6"
    >
      <p className="text-xs font-medium uppercase text-slate-500">
        {text.questionLabel(number)}
      </p>
      <h2
        id={titleId}
        className="mt-1 break-words text-base font-semibold sm:text-lg"
      >
        {question.text}
      </h2>

      <div className="mt-3 space-y-3" aria-live="polite">
        {status === 'none' && (
          <p className="text-sm text-slate-600">{text.notGenerated}</p>
        )}

        {isGenerating && (
          <p
            role="status"
            className="flex items-center gap-2 text-sm text-slate-700"
          >
            <FiRefreshCw
              className="shrink-0 animate-spin text-slate-500"
              aria-hidden="true"
            />
            {hasSections ? text.regenerating : text.generating}
          </p>
        )}

        {status === 'failed' && (
          <p role="alert" className="flex items-start gap-2 text-sm text-red-700">
            <FiAlertCircle className="mt-0.5 shrink-0" aria-hidden="true" />
            <span className="break-words">
              {answer.errorMessage || text.failed}
            </span>
          </p>
        )}

        {answer?.isOutdated && !isGenerating && (
          <p className="rounded-md border border-amber-200 bg-amber-50 p-2 text-sm text-amber-900">
            {text.outdated}
          </p>
        )}
      </div>

      {hasSections && (
        <div className={`mt-4 ${isGenerating ? 'opacity-60' : ''}`}>
          <AnswerSections sections={answer.sections} />
        </div>
      )}

      {!isGenerating && (
        <div className="mt-5">
          <button
            type="button"
            onClick={() => onGenerate(question._id)}
            disabled={isBusy || !canGenerate}
            className={actionButtonClass}
          >
            <FiRefreshCw aria-hidden="true" />
            {actionLabel}
          </button>
        </div>
      )}
    </article>
  );
}

export default AnswerCard;