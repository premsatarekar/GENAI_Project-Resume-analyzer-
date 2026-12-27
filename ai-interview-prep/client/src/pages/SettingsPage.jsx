import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { authApi } from '../api/authApi.js';
import FormInput from '../components/FormInput.jsx';
import SubmitButton from '../components/SubmitButton.jsx';
import { APP_TEXT } from '../data/appText.js';
import { useAuth } from '../hooks/useAuth.js';
import { changePasswordSchema } from '../schemas/authSchemas.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

function SettingsPage() {
  const { user, setUser } = useAuth();
  const text = APP_TEXT.settings.changePassword;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values) => {
    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success(text.success);
      // Backend ne sab sessions band kar diye. User saaf hote hi /login par bhej diya jayega
      setUser(null);
    } catch (error) {
      toast.error(getErrorMessage(error, text.failed));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold xs:text-2xl sm:text-3xl">
        {APP_TEXT.settings.title}
      </h1>

      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-sm xs:p-6 sm:p-8">
        {user.authProvider === 'google' ? (
          <>
            <h2 className="text-lg font-semibold">{text.googleTitle}</h2>
            <p className="mt-2 text-sm text-slate-600">{text.googleBody}</p>
          </>
        ) : (
          <>
            <h2 className="text-lg font-semibold">{text.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{text.subtitle}</p>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-6 space-y-4"
            >
              <FormInput
                id="currentPassword"
                type="password"
                label={APP_TEXT.fields.currentPassword.label}
                placeholder={APP_TEXT.fields.currentPassword.placeholder}
                autoComplete="current-password"
                registration={register('currentPassword')}
                error={errors.currentPassword?.message}
              />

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
                loadingText={text.submitting}
              >
                {text.submit}
              </SubmitButton>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

export default SettingsPage;
