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

      <section className="rounded-lg border border-dashed border-slate-300 bg-white p-5 text-center xs:p-6 sm:p-8">
        <h2 className="text-lg font-semibold">
          {APP_TEXT.dashboard.emptyTitle}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          {APP_TEXT.dashboard.emptyBody}
        </p>
      </section>
    </div>
  );
}

export default DashboardPage;
