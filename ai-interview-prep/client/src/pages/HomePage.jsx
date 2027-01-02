import { Link, Navigate } from 'react-router';
import FullPageLoader from '../components/FullPageLoader.jsx';
import { APP_TEXT } from '../data/appText.js';
import { LANDING_TEXT } from '../data/landingText.js';
import { useAuth } from '../hooks/useAuth.js';

function HomePage() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <FullPageLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 xs:px-6 sm:px-8">
          <span className="text-base font-semibold xs:text-lg">
            {APP_TEXT.appName}
          </span>
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            {LANDING_TEXT.login}
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-10 xs:px-6 sm:px-8 sm:py-16">
        <section className="max-w-2xl">
          <h1 className="text-3xl font-semibold xs:text-4xl sm:text-5xl">
            {LANDING_TEXT.title}
          </h1>
          <p className="mt-4 text-base text-slate-600 sm:text-lg">
            {LANDING_TEXT.subtitle}
          </p>

          <div className="mt-8 flex flex-col gap-3 xs:flex-row">
            <Link
              to="/register"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-slate-900 px-5 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:w-auto"
            >
              {LANDING_TEXT.register}
            </Link>
            <Link
              to="/login"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:w-auto"
            >
              {LANDING_TEXT.login}
            </Link>
          </div>
        </section>

        <section aria-labelledby="features-heading" className="mt-12 sm:mt-16">
          <h2 id="features-heading" className="text-lg font-semibold">
            {LANDING_TEXT.featuresHeading}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {LANDING_TEXT.features.map((feature) => (
              <article
                key={feature.title}
                className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h3 className="font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-slate-600">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <p className="mt-10 text-xs text-slate-500">
          {LANDING_TEXT.disclaimer}
        </p>
      </main>
    </div>
  );
}

export default HomePage;
