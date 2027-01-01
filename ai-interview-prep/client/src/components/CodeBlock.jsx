import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiCheck, FiCopy } from 'react-icons/fi';
import { ANSWERS_TEXT } from '../data/answersText.js';

const text = ANSWERS_TEXT.codeBlock;

function CodeBlock({ code }) {
  const [isCopied, setIsCopied] = useState(false);

  // "Copied" 2 second baad wapas "Copy" ho jaye
  useEffect(() => {
    if (!isCopied) {
      return undefined;
    }

    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setIsCopied(true);
    } catch {
      toast.error(text.copyFailed);
    }
  };

  return (
    <div className="mt-2 overflow-hidden rounded-md border border-slate-200 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-700 px-3">
        <span className="text-xs font-medium uppercase text-slate-300">
          {text.label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm text-slate-200 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
        >
          {isCopied ? (
            <FiCheck aria-hidden="true" />
          ) : (
            <FiCopy aria-hidden="true" />
          )}
          <span aria-live="polite">{isCopied ? text.copied : text.copy}</span>
        </button>
      </div>

      <pre
        tabIndex={0}
        className="max-w-full overflow-x-auto p-3 text-sm text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default CodeBlock;
