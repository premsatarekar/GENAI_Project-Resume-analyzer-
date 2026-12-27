import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router';
import AuthLayout from '../components/AuthLayout.jsx';
import FormInput from '../components/FormInput.jsx';
import GoogleAuthSection from '../components/GoogleAuthSection.jsx';
import ResendVerificationButton from '../components/ResendVerificationButton.jsx';
import SubmitButton from '../components/SubmitButton.jsx';
import { APP_TEXT } from '../data/appText.js';
import { useAuth } from '../hooks/useAuth.js';
import { loginSchema } from '../schemas/authSchemas.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const [unverifiedEmail, setUnverifiedEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Google se fail hokar wapas aaye to error dikhao
  const hasGoogleError = searchParams.get('error') === 'google_failed';
  useEffect(() => {
    if (hasGoogleError) {
      toast.error(APP_TEXT.login.googleFailed, { id: 'google-failed' });
    }
  }, [hasGoogleError]);

  const onSubmit = async (values) => {
    setUnverifiedEmail('');
    try {
      await login(values);
      toast.success(APP_TEXT.login.success);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      // 403 matlab email verify nahi hui
      if (error.response?.status === 403) {
        setUnverifiedEmail(values.email);
      }
      toast.error(getErrorMessage(error, APP_TEXT.login.failed));
    }
  };

  return (
    <AuthLayout
      title={APP_TEXT.login.title}
      subtitle={APP_TEXT.login.subtitle}
      footer={
        <>
          {APP_TEXT.login.noAccount}{' '}
          <Link
            to="/register"
            className="font-medium text-slate-900 underline hover:text-slate-700"
          >
            {APP_TEXT.login.registerLink}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormInput
          id="email"
          type="email"
          label={APP_TEXT.fields.email.label}
          placeholder={APP_TEXT.fields.email.placeholder}
          autoComplete="email"
          registration={register('email')}
          error={errors.email?.message}
        />

        <FormInput
          id="password"
          type="password"
          label={APP_TEXT.fields.password.label}
          placeholder={APP_TEXT.fields.password.placeholder}
          autoComplete="current-password"
          registration={register('password')}
          error={errors.password?.message}
        />

        <div className="text-right">
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-slate-900 underline hover:text-slate-700"
          >
            {APP_TEXT.login.forgotLink}
          </Link>
        </div>

        <SubmitButton
          isLoading={isSubmitting}
          loadingText={APP_TEXT.login.submitting}
        >
          {APP_TEXT.login.submit}
        </SubmitButton>
      </form>

      {unverifiedEmail && (
        <div className="mt-4 space-y-3 rounded-md border border-amber-200 bg-amber-50 p-3">
          <p className="text-sm text-amber-900" role="alert">
            {APP_TEXT.login.verifyNeeded}
          </p>
          <ResendVerificationButton email={unverifiedEmail} />
        </div>
      )}

      <GoogleAuthSection />
    </AuthLayout>
  );
}

export default LoginPage;
