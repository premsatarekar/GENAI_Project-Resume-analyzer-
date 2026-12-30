import { Link } from 'react-router';
import OnboardingGuide from '../components/OnboardingGuide.jsx';
import { APP_TEXT } from '../data/appText.js';
import { useAuth } from '../hooks/useAuth.js';

function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="break-words text-xl font-semibold xs:text-2xl sm:text-3xl">
          {APP_TEXT.dashboard.welcome}, {user.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600 sm:text-base">
          {APP_TEXT.dashboard.subtitle}
        </p>
      </div>

      <OnboardingGuide userId={user._id} />

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm xs:p-6 sm:p-8">
        <h2 className="text-lg font-semibold">{APP_TEXT.dashboard.setsTitle}</h2>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          {APP_TEXT.dashboard.setsBody}
        </p>
        <div className="mt-5 flex flex-col gap-3 xs:flex-row">
          <Link
            to="/question-sets/new"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:w-auto"
          >
            {APP_TEXT.dashboard.setsCreate}
          </Link>
          <Link
            to="/question-sets"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:w-auto"
          >
            {APP_TEXT.dashboard.setsView}
          </Link>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;