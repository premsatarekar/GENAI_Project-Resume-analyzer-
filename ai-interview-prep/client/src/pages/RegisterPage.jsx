import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link } from 'react-router';
import { authApi } from '../api/authApi.js';
import AuthLayout from '../components/AuthLayout.jsx';
import FormInput from '../components/FormInput.jsx';
import GoogleAuthSection from '../components/GoogleAuthSection.jsx';
import ResendVerificationButton from '../components/ResendVerificationButton.jsx';
import SubmitButton from '../components/SubmitButton.jsx';
import { APP_TEXT } from '../data/appText.js';
import { registerSchema } from '../schemas/authSchemas.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

function RegisterPage() {
  const [registeredEmail, setRegisteredEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values) => {
    try {
      // confirmPassword backend ko nahi bhejna
      await authApi.register({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      toast.success(APP_TEXT.register.success);
      setRegisteredEmail(values.email);
    } catch (error) {
      toast.error(getErrorMessage(error, APP_TEXT.register.failed));
    }
  };

  // Account ban gaya, ab "email check karo" wala panel
  if (registeredEmail) {
    return (
      <AuthLayout title={APP_TEXT.register.successTitle}>
        <p className="text-sm text-slate-600 sm:text-base">
          {APP_TEXT.register.successBody}
        </p>
        <p className="mt-1 break-all font-medium text-slate-900">
          {registeredEmail}
        </p>
        <p className="mt-3 text-sm text-slate-600">
          {APP_TEXT.register.successHint}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <ResendVerificationButton email={registeredEmail} />
          <Link
            to="/login"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md text-sm font-medium text-slate-900 underline hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            {APP_TEXT.common.backToLogin}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={APP_TEXT.register.title}
      subtitle={APP_TEXT.register.subtitle}
      footer={
        <>
          {APP_TEXT.register.haveAccount}{' '}
          <Link
            to="/login"
            className="font-medium text-slate-900 underline hover:text-slate-700"
          >
            {APP_TEXT.register.loginLink}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormInput
          id="name"
          label={APP_TEXT.fields.name.label}
          placeholder={APP_TEXT.fields.name.placeholder}
          autoComplete="name"
          registration={register('name')}
          error={errors.name?.message}
        />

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
          label={APP_TEXT.fields.newPassword.label}
          placeholder={APP_TEXT.fields.newPassword.placeholder}
          autoComplete="new-password"
          registration={register('password')}
          error={errors.password?.message}
        />

        <FormInput
          id="confirmPassword"
          type="password"
          label={APP_TEXT.fields.confirmPassword.label}
          placeholder={APP_TEXT.fields.confirmPassword.placeholder}
          autoComplete="new-password"
          registration={register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />

        <SubmitButton
          isLoading={isSubmitting}
          loadingText={APP_TEXT.register.submitting}
        >
          {APP_TEXT.register.submit}
        </SubmitButton>
      </form>

      <GoogleAuthSection />
    </AuthLayout>
  );
}

export default RegisterPage;