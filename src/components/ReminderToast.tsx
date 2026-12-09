import { useWorkspace } from '../context/WorkspaceContext';

export function ReminderToast() {
  const { toast, dismissToast } = useWorkspace();

  if (!toast) return null;

  return (
    <div
      role="alert"
      aria-live="polite"
      className="fixed bottom-gutter-lg right-gutter-lg z-50 w-80 sm:w-96 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-primary dark:border-dark-primary p-gutter-md flex items-start gap-gutter-sm shadow-lg"
    >
      <span
        className="material-symbols-outlined text-[22px] text-light-warning dark:text-dark-warning shrink-0 mt-0.5"
        aria-hidden="true"
      >
        notifications_active
      </span>
      <div className="flex-1 flex flex-col gap-gutter-xs">
        <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
          {toast.title}
        </span>
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {toast.body}
        </span>
      </div>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Tutup notifikasi pengingat"
        className="w-7 h-7 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high shrink-0 cursor-pointer"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          close
        </span>
      </button>
    </div>
  );
}
