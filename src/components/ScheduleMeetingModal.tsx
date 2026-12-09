import { useState } from 'react';
import type { FormEvent } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';

interface ScheduleMeetingModalProps {
  open: boolean;
  onClose: () => void;
}

export function ScheduleMeetingModal({ open, onClose }: ScheduleMeetingModalProps) {
  const { addSchedule, settings, showFeedbackBanner } = useWorkspace();
  const [title, setTitle] = useState('');
  const [dateLabel, setDateLabel] = useState('Hari ini');
  const [timeLabel, setTimeLabel] = useState('16:00 WIB');
  const [location, setLocation] = useState('Ruang Meet');
  const [reminderLead, setReminderLead] = useState(`${settings.meetingReminderLead} sebelumnya`);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;

    setSaving(true);
    try {
      await addSchedule({
        title: title.trim(),
        dateLabel: dateLabel.trim() || 'Hari ini',
        timeLabel: timeLabel.trim() || '14:00 WIB',
        location: location.trim() || 'Ruang Meet',
        reminderLead,
      });
      setTitle('');
      onClose();
      showFeedbackBanner(
        `Jadwal meeting "${title.trim()}" berhasil ditambahkan ke kalender & pengingat Anda.`,
        'success',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-dark-surface/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-xl">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[22px] text-light-tertiary dark:text-dark-tertiary"
              aria-hidden="true"
            >
              event_available
            </span>
            <h2
              id="schedule-modal-title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Tambah Jadwal Meeting
            </h2>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Tutup form tambah jadwal meeting"
            className="w-8 h-8 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Judul Meeting
            </span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Koordinasi Tim Pemasaran"
              className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Tanggal
              </span>
              <input
                type="text"
                required
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                placeholder="Contoh: Besok, 9 Des"
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Jam Mulai
              </span>
              <input
                type="text"
                required
                value={timeLabel}
                onChange={(e) => setTimeLabel(e.target.value)}
                placeholder="Contoh: 14:00 WIB"
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md tabular-nums focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Lokasi / Ruang
              </span>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ruang Meet / Zoom"
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Pengingat
              </span>
              <select
                value={reminderLead}
                onChange={(e) => setReminderLead(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              >
                <option value="10 menit sebelumnya">10 menit sebelumnya</option>
                <option value="15 menit sebelumnya">15 menit sebelumnya</option>
                <option value="30 menit sebelumnya">30 menit sebelumnya</option>
                <option value="1 jam sebelumnya">1 jam sebelumnya</option>
              </select>
            </label>
          </div>

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="px-gutter-md py-gutter-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan Jadwal'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
