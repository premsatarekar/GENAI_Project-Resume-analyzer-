import { FcGoogle } from 'react-icons/fc';
import { authApi } from '../api/authApi.js';
import { APP_TEXT } from '../data/appText.js';

function GoogleAuthSection() {
  return (
    <div className="mt-6">
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-xs uppercase text-slate-500">
          {APP_TEXT.common.orDivider}
        </span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <a
        href={authApi.googleLoginUrl}
        className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        <FcGoogle className="text-xl" aria-hidden="true" />
        {APP_TEXT.common.googleButton}
      </a>
    </div>
  );
}

export default GoogleAuthSection;
