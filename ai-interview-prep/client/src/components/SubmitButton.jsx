import { FiRefreshCw } from 'react-icons/fi';

function SubmitButton({ isLoading, loadingText, children }) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isLoading && <FiRefreshCw className="animate-spin" aria-hidden="true" />}
      {isLoading ? loadingText : children}
    </button>
  );
}

export default SubmitButton;
