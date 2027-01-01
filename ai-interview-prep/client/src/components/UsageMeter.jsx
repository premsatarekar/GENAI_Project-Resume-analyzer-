import { ANSWERS_TEXT } from '../data/answersText.js';
import { formatTime } from '../utils/formatDate.js';

const text = ANSWERS_TEXT.usage;

function UsageMeter({ usage }) {
  const percent = Math.min(100, Math.round((usage.used / usage.limit) * 100));
  const isExhausted = usage.remaining === 0;

  return (
    <section
      aria-labelledby="usage-title"
      className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm xs:p-5"
    >
      <div className="flex flex-col gap-1 xs:flex-row xs:items-center xs:justify-between">
        <h2 id="usage-title" className="text-sm font-medium text-slate-900">
          {text.title}
        </h2>
        <p className="text-sm text-slate-600">
          {text.summary(usage.used, usage.limit)}
        </p>
      </div>

      <div
        role="progressbar"
        aria-label={text.ariaLabel}
        aria-valuemin={0}
        aria-valuemax={usage.limit}
        aria-valuenow={usage.used}
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className={`h-full rounded-full ${
            isExhausted ? 'bg-red-500' : 'bg-slate-900'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="mt-2 text-xs text-slate-500">
        {isExhausted ? `${text.exhausted} ` : ''}
        {text.resets(formatTime(usage.resetsAt))}
      </p>
    </section>
  );
}

export default UsageMeter;