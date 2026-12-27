import { FiRefreshCw } from 'react-icons/fi';
import { APP_TEXT } from '../data/appText.js';

function FullPageLoader() {
  return (
    <main
      className="flex min-h-screen items-center justify-center px-4"
      role="status"
      aria-live="polite"
    >
      <FiRefreshCw
        className="shrink-0 animate-spin text-slate-500"
        aria-hidden="true"
      />
      <p className="ml-2 text-slate-700">{APP_TEXT.common.loading}</p>
    </main>
  );
}

export default FullPageLoader;
