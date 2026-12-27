import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { authApi } from '../api/authApi.js';
import AuthLayout from '../components/AuthLayout.jsx';
import FormInput from '../components/FormInput.jsx';
import SubmitButton from '../components/SubmitButton.jsx';
import { APP_TEXT } from '../data/appText.js';
import { useAuth } from '../hooks/useAuth.js';
import { resetPasswordSchema } from '../schemas/authSchemas.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setUser } = useAuth();
  const token = searchParams.get('token');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const onSubmit = async (values) => {
    try {
      await authApi.resetPassword({ token, newPassword: values.newPassword });
      // Backend ne cookies hata di, frontend ka user bhi saaf karo
      setUser(null);
      toast.success(APP_TEXT.reset.success);
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, APP_TEXT.reset.failed));
    }
  };

  if (!token) {
    return (
      <AuthLayout title={APP_TEXT.reset.invalidTitle}>
        <p className="text-sm text-slate-600 sm:text-base">
          {APP_TEXT.reset.invalidBody}
        </p>
        <div className="mt-6">
          <Link
            to="/forgot-password"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            {APP_TEXT.reset.requestNew}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={APP_TEXT.reset.title} subtitle={APP_TEXT.reset.subtitle}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormInput
          id="newPassword"
          type="password"
          label={APP_TEXT.fields.newPassword.label}
          placeholder={APP_TEXT.fields.newPassword.placeholder}
          autoComplete="new-password"
          registration={register('newPassword')}
          error={errors.newPassword?.message}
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
          loadingText={APP_TEXT.reset.submitting}
        >
          {APP_TEXT.reset.submit}
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}

export default ResetPasswordPage;
