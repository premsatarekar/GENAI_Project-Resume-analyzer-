import { ANSWER_SECTION_KEYS } from '../constants/questionSet.js';
import { APP_TEXT } from '../data/appText.js';
import CodeBlock from './CodeBlock.jsx';

// Har section ki value ke hisaab se alag dikhana
const renderValue = (key, value) => {
  if (key === 'interviewPoints') {
    return (
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
        {value.map((point, index) => (
          <li key={`${index}-${point}`} className="break-words">
            {point}
          </li>
        ))}
      </ul>
    );
  }

  if (key === 'codeExample') {
    return <CodeBlock code={value} />;
  }

  return (
    <p className="mt-1 whitespace-pre-line break-words text-sm text-slate-700">
      {value}
    </p>
  );
};

function AnswerSections({ sections }) {
  const keys = ANSWER_SECTION_KEYS.filter((key) => sections[key]);

  return (
    <div className="space-y-4">
      {keys.map((key) => (
        <section key={key}>
          <h3 className="text-sm font-semibold text-slate-900">
            {APP_TEXT.questionSets.sections[key].label}
          </h3>
          {renderValue(key, sections[key])}
        </section>
      ))}
    </div>
  );
}

export default AnswerSections;