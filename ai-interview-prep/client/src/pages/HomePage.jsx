import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiAlertCircle, FiCheckCircle, FiRefreshCw } from 'react-icons/fi';
import api from '../api/axios.js';
import { APP_TEXT } from '../data/appText.js';

function HomePage() {
  // status teen me se ek: 'loading' | 'success' | 'error'
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  const checkServer = useCallback(async (signal, showToast = false) => {
    try {
      const response = await api.get('/health', { signal });
      setMessage(response.data.message);
      setStatus('success');
      if (showToast) {
        toast.success(APP_TEXT.health.toastSuccess);
      }
    } catch (error) {
      // Page chhodne par request cancel hui, to kuch mat dikhao
      if (error.code === 'ERR_CANCELED') {
        return;
      }
      setMessage(error.response?.data?.message || APP_TEXT.health.networkError);
      setStatus('error');
      if (showToast) {
        toast.error(APP_TEXT.health.toastError);
      }
    }
  }, []);

  // Page khulte hi ek baar check karo
  useEffect(() => {
    const controller = new AbortController();
    checkServer(controller.signal);
    return () => controller.abort();
  }, [checkServer]);

  const handleRetry = async () => {
    setStatus('loading');
    await checkServer(undefined, true);
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 xs:px-6 sm:px-8">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-sm xs:p-6 sm:p-8">
        <h1 className="text-xl font-semibold xs:text-2xl sm:text-3xl">
          {APP_TEXT.appName}
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          {APP_TEXT.tagline}
        </p>

        <div className="mt-6 border-t border-slate-200 pt-6">
          <h2 className="text-sm font-medium text-slate-500">
            {APP_TEXT.health.title}
          </h2>

          <div
            className="mt-3 flex items-start gap-2"
            role="status"
            aria-live="polite"
          >
            {status === 'loading' && (
              <>
                <FiRefreshCw
                  className="mt-1 shrink-0 animate-spin text-slate-500"
                  aria-hidden="true"
                />
                <p className="text-slate-700">{APP_TEXT.health.checking}</p>
              </>
            )}

            {status === 'success' && (
              <>
                <FiCheckCircle
                  className="mt-1 shrink-0 text-green-600"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-medium text-green-700">
                    {APP_TEXT.health.connected}
                  </p>
                  <p className="break-words text-sm text-slate-600">
                    {message}
                  </p>
                </div>
              </>
            )}

            {status === 'error' && (
              <>
                <FiAlertCircle
                  className="mt-1 shrink-0 text-red-600"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-medium text-red-700">
                    {APP_TEXT.health.failed}
                  </p>
                  <p className="break-words text-sm text-slate-600">
                    {message}
                  </p>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleRetry}
            disabled={status === 'loading'}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60 xs:w-auto"
          >
            <FiRefreshCw aria-hidden="true" />
            {APP_TEXT.health.retry}
          </button>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
