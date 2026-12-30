import { ANSWER_SECTION_KEYS } from '../constants/questionSet.js';
import { APP_TEXT } from '../data/appText.js';

const text = APP_TEXT.questionSets.form;

function AnswerSectionsField({ register, error }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-slate-700">
        {text.sectionsLegend}
      </legend>
      <p className="mt-1 text-xs text-slate-500">{text.sectionsHint}</p>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {ANSWER_SECTION_KEYS.map((key) => {
          const section = APP_TEXT.questionSets.sections[key];
          const inputId = `section-${key}`;

          return (
            <label
              key={key}
              htmlFor={inputId}
              className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-slate-200 p-3 hover:bg-slate-50"
            >
              <input
                id={inputId}
                type="checkbox"
                value={key}
                className="mt-0.5 size-4 shrink-0 accent-slate-900"
                {...register('answerSections')}
              />
              <span>
                <span className="block text-sm font-medium text-slate-900">
                  {section.label}
                </span>
                <span className="block text-xs text-slate-500">
                  {section.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export default AnswerSectionsField; 
