import { useWorkspace } from '../context/WorkspaceContext';

export function SummaryCards() {
  const { tasks, schedules } = useWorkspace();

  const activeTasksCount = tasks.filter((t) => !t.completed).length;
  const urgentTodayCount = tasks.filter(
    (t) => !t.completed && t.deadlineGroup === 'today',
  ).length;

  const nextSchedule = schedules[0];

  return (
    <section aria-label="Ringkasan Hari Ini">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        {/* Card 1: Tugas Hari Ini */}
        <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-body text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tugas Hari Ini
            </h2>
            <span
              className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            >
              task_alt
            </span>
          </header>
          <div className="flex items-baseline gap-gutter-sm">
            <p className="font-headline text-display-lg-mobile md:text-display-lg tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {activeTasksCount}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              tugas perlu diselesaikan
            </p>
          </div>
        </article>

        {/* Card 2: Mendekati Deadline */}
        <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-body text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Mendekati Deadline
            </h2>
            <span
              className="material-symbols-outlined text-[20px] text-light-warning dark:text-dark-warning"
              aria-hidden="true"
            >
              schedule
            </span>
          </header>
          <div className="flex items-baseline gap-gutter-sm">
            <p className="font-headline text-display-lg-mobile md:text-display-lg tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {urgentTodayCount}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              jatuh tempo dalam 24 jam
            </p>
          </div>
        </article>

        {/* Card 3: Jadwal Meeting Berikutnya */}
        <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-body text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Jadwal Meeting Berikutnya
            </h2>
            <span
              className="material-symbols-outlined text-[20px] text-light-tertiary dark:text-dark-tertiary"
              aria-hidden="true"
            >
              videocam
            </span>
          </header>
          {nextSchedule ? (
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-headline text-headline-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {nextSchedule.timeLabel}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {nextSchedule.title} • {nextSchedule.location}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Belum ada jadwal
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Klik Tambah Jadwal untuk menjadwalkan rapat
              </p>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
