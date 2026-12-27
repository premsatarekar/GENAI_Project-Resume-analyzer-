import { useState } from 'react';
import { APP_TEXT } from '../data/appText.js';
import { useOnboarding } from '../hooks/useOnboarding.js';

const secondaryButtonClass =
  'inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900';

const primaryButtonClass =
  'inline-flex min-h-11 items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900';

function OnboardingGuide({ userId }) {
  const { isCompleted, complete } = useOnboarding(userId);
  const [stepIndex, setStepIndex] = useState(0);

  if (isCompleted) {
    return null;
  }

  const steps = APP_TEXT.onboarding.steps;
  const step = steps[stepIndex];
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === steps.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      complete();
      return;
    }
    setStepIndex((previous) => previous + 1);
  };

  const handleBack = () => {
    setStepIndex((previous) => previous - 1);
  };

  return (
    <section
      aria-labelledby="onboarding-title"
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm xs:p-6"
    >
      <h2 id="onboarding-title" className="text-lg font-semibold">
        {APP_TEXT.onboarding.title}
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        {APP_TEXT.onboarding.subtitle}
      </p>

      <div className="mt-5 rounded-md bg-slate-50 p-4" aria-live="polite">
        <p className="text-xs font-medium uppercase text-slate-500">
          {APP_TEXT.onboarding.step} {stepIndex + 1} {APP_TEXT.onboarding.of}{' '}
          {steps.length}
        </p>
        <h3 className="mt-1 font-medium text-slate-900">{step.title}</h3>
        <p className="mt-1 text-sm text-slate-600">{step.description}</p>
      </div>

      <div className="mt-5 flex flex-col-reverse gap-3 xs:flex-row xs:items-center xs:justify-between">
        <button
          type="button"
          onClick={complete}
          className="inline-flex min-h-11 items-center justify-center rounded-md px-3 text-sm font-medium text-slate-600 underline hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          {APP_TEXT.onboarding.skip}
        </button>

        <div className="flex flex-col gap-3 xs:flex-row">
          {!isFirstStep && (
            <button
              type="button"
              onClick={handleBack}
              className={secondaryButtonClass}
            >
              {APP_TEXT.onboarding.back}
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            className={primaryButtonClass}
          >
            {isLastStep ? APP_TEXT.onboarding.finish : APP_TEXT.onboarding.next}
          </button>
        </div>
      </div>
    </section>
  );
}

export default OnboardingGuide;
