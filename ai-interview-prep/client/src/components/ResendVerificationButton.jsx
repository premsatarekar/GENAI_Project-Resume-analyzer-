import { useState } from 'react';
import toast from 'react-hot-toast';
import { authApi } from '../api/authApi.js';
import { APP_TEXT } from '../data/appText.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

function ResendVerificationButton({ email }) {
  const [isSending, setIsSending] = useState(false);

  const handleResend = async () => {
    setIsSending(true);
    try {
      await authApi.resendVerification({ email });
      toast.success(APP_TEXT.verification.resendSuccess);
    } catch (error) {
      toast.error(getErrorMessage(error, APP_TEXT.verification.resendError));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleResend}
      disabled={isSending}
      className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isSending
        ? APP_TEXT.verification.resending
        : APP_TEXT.verification.resend}
    </button>
  );
}

export default ResendVerificationButton;
