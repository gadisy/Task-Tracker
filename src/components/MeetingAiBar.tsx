import { useWorkspace } from '../context/WorkspaceContext';

interface MeetingAiBarProps {
  onOpenRecordModal: () => void;
}

export function MeetingAiBar({ onOpenRecordModal }: MeetingAiBarProps) {
  const { feedbackBanner } = useWorkspace();

  return (
    <section aria-label="Asisten Meeting AI">
      <div className="p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
        <div className="flex items-start sm:items-center gap-gutter-sm">
          <span
            className="material-symbols-outlined text-[22px] text-light-primary dark:text-dark-primary shrink-0 mt-0.5 sm:mt-0"
            aria-hidden="true"
          >
            auto_awesome
          </span>
          <div className="flex flex-col">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Asisten Meeting AI
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Rekam rapat langsung untuk diubah AI menjadi transkrip teks lengkap, kesimpulan utama, dan daftar tindak lanjut di layar.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenRecordModal}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change ease-state-change shrink-0 whitespace-nowrap cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            mic
          </span>
          <span className="font-label text-label-lg">Rekam &amp; Ringkas AI</span>
        </button>
      </div>

      {feedbackBanner && (
        <p
          role="status"
          className={`mt-gutter-sm px-gutter-md py-gutter-sm rounded-md font-body text-body-sm ${
            feedbackBanner.tone === 'error'
              ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
              : 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
          }`}
        >
          {feedbackBanner.text}
        </p>
      )}
    </section>
  );
}
