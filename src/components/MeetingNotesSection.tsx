import { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import type { MeetingNote } from '../types';

interface MeetingNotesSectionProps {
  onStartRecordWithTitle: (title: string) => void;
  onOpenScheduleModal: () => void;
}

function downloadMeetingNote(meeting: MeetingNote) {
  const lines: string[] = [
    `HASIL MEETING — ${meeting.title}`,
    `Waktu: ${meeting.timestampLabel}`,
    '',
    'KESIMPULAN UTAMA:',
    meeting.summary,
    '',
  ];

  if (meeting.actionItems.length > 0) {
    lines.push('TINDAK LANJUT TERDETEKSI:');
    meeting.actionItems.forEach((item, idx) => {
      lines.push(`${idx + 1}. [${item.priority}] ${item.title}${item.converted ? ' (Sudah jadi tugas)' : ''}`);
    });
    lines.push('');
  }

  if (meeting.transcript) {
    lines.push('TRANSKRIP LENGKAP:');
    lines.push(meeting.transcript);
  }

  const content = lines.join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safeSlug = meeting.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'hasil-meeting';

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeSlug}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function MeetingNotesSection({
  onStartRecordWithTitle,
  onOpenScheduleModal,
}: MeetingNotesSectionProps) {
  const { meetings, schedules, deleteSchedule, convertActionItemToTask } = useWorkspace();
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleTranscript = (id: string, currentExpanded: boolean) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !currentExpanded }));
  };

  return (
    <section
      aria-label="Catatan Meeting dan Ringkasan AI"
      className="lg:col-span-5 flex flex-col gap-gutter-md"
    >
      {/* Jadwal Meeting Mendatang */}
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Jadwal Meeting Mendatang
          </h2>
          <button
            type="button"
            onClick={onOpenScheduleModal}
            className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              add
            </span>
            <span>Tambah Jadwal</span>
          </button>
        </div>

        <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {schedules.length === 0 ? (
            <div className="p-gutter-md text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Belum ada jadwal meeting mendatang.
            </div>
          ) : (
            schedules.map((sched) => (
              <div
                key={sched.id}
                className="p-gutter-md flex items-center justify-between gap-gutter-sm"
              >
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {sched.title}
                  </span>
                  <span className="font-body text-body-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {sched.dateLabel}, {sched.timeLabel} • {sched.location}
                  </span>
                </div>
                <div className="flex items-center gap-gutter-xs shrink-0">
                  <button
                    type="button"
                    onClick={() => onStartRecordWithTitle(sched.title)}
                    title="Rekam meeting ini sekarang"
                    className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      mic
                    </span>
                    <span>Rekam</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSchedule(sched.id)}
                    aria-label={`Hapus jadwal ${sched.title}`}
                    title="Hapus jadwal"
                    className="w-7 h-7 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Hasil Meeting: Transkrip Teks & Ringkasan AI */}
      <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Hasil Meeting &amp; Ringkasan AI
        </h2>
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Tampil otomatis
        </span>
      </div>

      <div className="flex flex-col gap-gutter-md">
        {meetings.length === 0 ? (
          <div className="p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[28px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            >
              mic_none
            </span>
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Belum ada hasil meeting
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Rekam meeting untuk menampilkan transkrip teks dan kesimpulan AI di sini.
            </p>
          </div>
        ) : (
          meetings.map((meeting) => {
            const isExpanded =
              expandedIds[meeting.id] !== undefined
                ? expandedIds[meeting.id]
                : Boolean(meeting.defaultExpanded);
            return (
              <article
                key={meeting.id}
                className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
              >
                <header className="flex items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      {meeting.title}
                    </h3>
                    <p className="font-body text-body-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {meeting.timestampLabel}
                    </p>
                  </div>
                  <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-md shrink-0 whitespace-nowrap">
                    AI Summary
                  </span>
                </header>

                <div className="flex flex-col gap-gutter-xs">
                  <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Kesimpulan Utama
                  </p>
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                    {meeting.summary}
                  </p>
                </div>

                {/* Action Items List */}
                {meeting.actionItems.length > 0 && (
                  <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Tindak Lanjut Terdeteksi
                    </span>

                    {meeting.actionItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high"
                      >
                        <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface flex-1">
                          {item.title}
                        </span>
                        <button
                          type="button"
                          disabled={item.converted}
                          onClick={() => convertActionItemToTask(meeting.id, item.id)}
                          className={
                            item.converted
                              ? 'inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container transition-colors duration-state-change shrink-0 whitespace-nowrap'
                              : 'inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:opacity-90 transition-colors duration-state-change shrink-0 whitespace-nowrap cursor-pointer'
                          }
                        >
                          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                            {item.converted ? 'check' : 'add_task'}
                          </span>
                          <span className="font-label text-label-md">
                            {item.converted ? 'Ditambahkan' : 'Jadikan Tugas'}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Progressive Disclosure: Transcript & Download */}
                <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
                  <div className="flex items-center gap-gutter-md">
                    {meeting.transcript && (
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleTranscript(meeting.id, isExpanded)}
                        className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          description
                        </span>
                        <span>
                          {isExpanded ? 'Sembunyikan Transkrip' : 'Lihat Transkrip Teks'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => downloadMeetingNote(meeting)}
                      className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary hover:underline cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        download
                      </span>
                      <span>Unduh Hasil</span>
                    </button>
                  </div>

                  {meeting.fileMeta && (
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {meeting.fileMeta}
                    </span>
                  )}
                </footer>

                {meeting.transcript && isExpanded && (
                  <div className="p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty whitespace-pre-line">
                    {meeting.transcript}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
