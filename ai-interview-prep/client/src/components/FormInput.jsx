import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { APP_TEXT } from '../data/appText.js';

function FormInput({
  id,
  label,
  type = 'text',
  registration,
  error,
  placeholder,
  autoComplete,
}) {
  const [isVisible, setIsVisible] = useState(false);

  const isPassword = type === 'password';
  const inputType = isPassword && isVisible ? 'text' : type;
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div className="relative mt-1">
        <input
          id={id}
          type={inputType}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className={`block min-h-11 w-full rounded-md border bg-white px-3 text-base text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-900 sm:text-sm ${
            error ? 'border-red-500' : 'border-slate-300'
          } ${isPassword ? 'pr-12' : ''}`}
          {...registration}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setIsVisible((previous) => !previous)}
            aria-label={
              isVisible
                ? APP_TEXT.common.hidePassword
                : APP_TEXT.common.showPassword
            }
            aria-pressed={isVisible}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md text-slate-500 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-900"
          >
            {isVisible ? (
              <FiEyeOff aria-hidden="true" />
            ) : (
              <FiEye aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default FormInput;
