import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router';
import { authApi } from '../api/authApi.js';
import AuthLayout from '../components/AuthLayout.jsx';
import SubmitButton from '../components/SubmitButton.jsx';
import { APP_TEXT } from '../data/appText.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

const primaryLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900';

function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  // 'idle' | 'loading' | 'success' | 'error'
  const [status, setStatus] = useState('idle');

  const handleVerify = async (event) => {
    event.preventDefault();
    setStatus('loading');
    try {
      await authApi.verifyEmail({ token });
      setStatus('success');
      toast.success(APP_TEXT.verify.successTitle);
    } catch (error) {
      setStatus('error');
      toast.error(getErrorMessage(error, APP_TEXT.verify.failed));
    }
  };

  if (!token) {
    return (
      <AuthLayout title={APP_TEXT.verify.invalidTitle}>
        <p className="text-sm text-slate-600 sm:text-base">
          {APP_TEXT.verify.invalidBody}
        </p>
        <div className="mt-6">
          <Link to="/login" className={primaryLinkClass}>
            {APP_TEXT.verify.loginLink}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (status === 'success') {
    return (
      <AuthLayout title={APP_TEXT.verify.successTitle}>
        <p className="text-sm text-slate-600 sm:text-base">
          {APP_TEXT.verify.successBody}
        </p>
        <div className="mt-6">
          <Link to="/login" className={primaryLinkClass}>
            {APP_TEXT.verify.loginLink}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={APP_TEXT.verify.title}
      subtitle={APP_TEXT.verify.subtitle}
    >
      <form onSubmit={handleVerify}>
        <SubmitButton
          isLoading={status === 'loading'}
          loadingText={APP_TEXT.verify.submitting}
        >
          {APP_TEXT.verify.submit}
        </SubmitButton>
      </form>

      {status === 'error' && (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-red-600" role="alert">
            {APP_TEXT.verify.errorHint}
          </p>
          <Link to="/login" className={primaryLinkClass}>
            {APP_TEXT.verify.loginLink}
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}

export default VerifyEmailPage;
