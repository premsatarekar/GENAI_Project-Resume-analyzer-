import { useEffect, useId, useRef } from 'react';
import { APP_TEXT } from '../data/appText.js';

function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel,
  loadingLabel,
  isLoading,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Escape dabane par browser dialog band karna chahta hai, hum state se control karte hain
  const handleCancel = (event) => {
    event.preventDefault();
    if (!isLoading) {
      onCancel();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-slate-200 bg-white p-5 text-slate-900 shadow-lg backdrop:bg-slate-900/50 xs:p-6"
    >
      <h2 id={titleId} className="text-lg font-semibold">
        {title}
      </h2>
      <p id={descriptionId} className="mt-2 break-words text-sm text-slate-600">
        {description}
      </p>

      <div className="mt-6 flex flex-col-reverse gap-3 xs:flex-row xs:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {APP_TEXT.common.cancel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isLoading}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? loadingLabel : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}

export default ConfirmDialog;
