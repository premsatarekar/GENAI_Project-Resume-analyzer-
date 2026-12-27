import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link } from 'react-router';
import { authApi } from '../api/authApi.js';
import AuthLayout from '../components/AuthLayout.jsx';
import FormInput from '../components/FormInput.jsx';
import SubmitButton from '../components/SubmitButton.jsx';
import { APP_TEXT } from '../data/appText.js';
import { forgotPasswordSchema } from '../schemas/authSchemas.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

const backToLoginLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center rounded-md text-sm font-medium text-slate-900 underline hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900';

function ForgotPasswordPage() {
  const [isSent, setIsSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values) => {
    try {
      await authApi.forgotPassword(values);
      setIsSent(true);
    } catch (error) {
      toast.error(getErrorMessage(error, APP_TEXT.forgot.failed));
    }
  };

  if (isSent) {
    return (
      <AuthLayout title={APP_TEXT.forgot.successTitle}>
        <p className="text-sm text-slate-600 sm:text-base">
          {APP_TEXT.forgot.successBody}
        </p>
        <div className="mt-6">
          <Link to="/login" className={backToLoginLinkClass}>
            {APP_TEXT.common.backToLogin}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={APP_TEXT.forgot.title}
      subtitle={APP_TEXT.forgot.subtitle}
      footer={
        <Link
          to="/login"
          className="font-medium text-slate-900 underline hover:text-slate-700"
        >
          {APP_TEXT.common.backToLogin}
        </Link>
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

        <SubmitButton
          isLoading={isSubmitting}
          loadingText={APP_TEXT.forgot.submitting}
        >
          {APP_TEXT.forgot.submit}
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}

export default ForgotPasswordPage;
