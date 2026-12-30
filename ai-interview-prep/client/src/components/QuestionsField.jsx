import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { MAX_QUESTIONS_PER_SET } from '../constants/questionSet.js';
import { APP_TEXT } from '../data/appText.js';

const text = APP_TEXT.questionSets.form;

function QuestionsField({ fields, register, errors, onAdd, onRemove }) {
  const isAtMax = fields.length >= MAX_QUESTIONS_PER_SET;
  const isAtMin = fields.length <= 1;
  const arrayError =
    errors.questions?.root?.message ?? errors.questions?.message;

  return (
    <fieldset>
      <legend className="text-sm font-medium text-slate-700">
        {text.questionsLegend}
      </legend>
      <p className="mt-1 text-xs text-slate-500">
        {text.questionsCounter(fields.length, MAX_QUESTIONS_PER_SET)}
      </p>

      <ul className="mt-3 space-y-4">
        {fields.map((field, index) => {
          const inputId = `question-${field.id}`;
          const errorId = `${inputId}-error`;
          const error = errors.questions?.[index]?.text?.message;

          return (
            <li key={field.id}>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={inputId}
                  className="text-sm font-medium text-slate-700"
                >
                  {text.questionLabel(index + 1)}
                </label>
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  disabled={isAtMin}
                  aria-label={text.removeQuestion(index + 1)}
                  className="inline-flex size-11 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiTrash2 aria-hidden="true" />
                </button>
              </div>

              <textarea
                id={inputId}
                rows={2}
                placeholder={text.questionPlaceholder}
                aria-invalid={error ? 'true' : 'false'}
                aria-describedby={error ? errorId : undefined}
                className={`mt-1 block w-full resize-y rounded-md border bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-900 sm:text-sm ${
                  error ? 'border-red-500' : 'border-slate-300'
                }`}
                {...register(`questions.${index}.text`)}
              />

              {error && (
                <p
                  id={errorId}
                  role="alert"
                  className="mt-1 text-sm text-red-600"
                >
                  {error}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {arrayError && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {arrayError}
        </p>
      )}

      <button
        type="button"
        onClick={onAdd}
        disabled={isAtMax}
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60 xs:w-auto"
      >
        <FiPlus aria-hidden="true" />
        {text.addQuestion}
      </button>

      {isAtMax && (
        <p className="mt-2 text-xs text-slate-500">
          {text.maxQuestionsReached}
        </p>
      )}
    </fieldset>
  );
}

export default QuestionsField;
