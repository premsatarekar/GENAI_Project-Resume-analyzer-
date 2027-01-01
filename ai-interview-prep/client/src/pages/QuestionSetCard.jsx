import { Link } from 'react-router';
import { ANSWERS_TEXT } from '../data/answersText.js';
import { APP_TEXT } from '../data/appText.js';
import { formatDate } from '../utils/formatDate.js';

const text = APP_TEXT.questionSets;

function QuestionSetCard({ questionSet, onDelete }) {
  return (
    <article className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="break-words text-lg font-semibold">{questionSet.title}</h2>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <span className="max-w-full break-words rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
          {questionSet.technology}
        </span>
        <span className="text-slate-600">
          {text.experienceLevels[questionSet.experienceLevel]}
        </span>
      </div>

      <p className="mt-3 text-sm text-slate-600">
        {text.questionCount(questionSet.questionCount)}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        {text.updated} {formatDate(questionSet.updatedAt)}
      </p>

      <div className="mt-5 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
        <Link
          to={`/question-sets/${questionSet._id}`}
          aria-label={ANSWERS_TEXT.viewAnswersAria(questionSet.title)}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:w-auto"
        >
          {ANSWERS_TEXT.viewAnswers}
        </Link>
        <Link
          to={`/question-sets/${questionSet._id}/edit`}
          aria-label={text.editAria(questionSet.title)}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:w-auto"
        >
          {text.edit}
        </Link>
        <button
          type="button"
          onClick={() => onDelete(questionSet)}
          aria-label={text.deleteAria(questionSet.title)}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-red-200 bg-white px-4 text-sm font-medium text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 xs:w-auto"
        >
          {text.delete}
        </button>
      </div>
    </article>
  );
}

export default QuestionSetCard;