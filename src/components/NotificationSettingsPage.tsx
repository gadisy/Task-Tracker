import { useEffect, useState } from 'react';
import { DEFAULT_SETTINGS } from '../data/seedData';
import { useWorkspace } from '../context/WorkspaceContext';
import type { NotificationSettings } from '../types';

export function NotificationSettingsPage() {
  const {
    isDark,
    toggleTheme,
    setView,
    settings,
    saveSettings,
    resetSettings,
    user,
  } = useWorkspace();

  const [draft, setDraft] = useState<NotificationSettings>(settings);
  const [savedVisible, setSavedVisible] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const showSavedBanner = () => {
    setSavedVisible(true);
    window.setTimeout(() => setSavedVisible(false), 3500);
  };

  const handleSave = async () => {
    await saveSettings(draft);
    showSavedBanner();
  };

  const handleReset = async () => {
    setDraft(DEFAULT_SETTINGS);
    await resetSettings();
    showSavedBanner();
  };

  const taskLeadOptions: NotificationSettings['taskReminderLead'][] = [
    '30 menit sebelumnya',
    '1 jam sebelumnya',
    '1 hari sebelumnya',
  ];

  const meetingLeadOptions: NotificationSettings['meetingReminderLead'][] = [
    '10 menit',
    '15 menit',
    '30 menit',
  ];

  const ownerName = user?.displayName ? user.displayName.split(' ')[0] : 'gadisyalwa';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header (Consistent App Shell) */}
      <header className="sticky top-0 z-30 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-10 h-10 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                checklist_rtl
              </span>
            </div>
            <div className="flex flex-col">
              <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
                TaskPulse
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {ownerName} • Ruang Kerja Pribadi
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ganti tema tampilan terang atau gelap"
              className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            {/* Back to Dashboard */}
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              <span className="font-label text-label-lg">Kembali ke Dashboard</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
        {/* Page Heading & Identity */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Pengaturan Notifikasi &amp; Pengingat
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Atur kapan dan bagaimana TaskPulse mengingatkan Anda tentang tenggat waktu tugas dan jadwal meeting.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 active:scale-[0.99] transition-colors duration-state-change shrink-0 whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              check
            </span>
            <span className="font-label text-label-lg">Simpan Pengaturan</span>
          </button>
        </div>

        {/* Status Feedback Banner */}
        {savedVisible && (
          <div
            role="status"
            className="p-gutter-md rounded-md bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container flex items-center gap-gutter-sm"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-md">
              Pengaturan notifikasi dan pengingat berhasil disimpan.
            </span>
          </div>
        )}

        {/* Section 1: Saluran Notifikasi */}
        <section
          aria-labelledby="section-channels"
          className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header className="flex items-center gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span
              className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            >
              notifications_active
            </span>
            <h3
              id="section-channels"
              className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Saluran Notifikasi
            </h3>
          </header>

          <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {/* Toggle Row 1 */}
            <div className="py-gutter-md first:pt-0 flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Notifikasi Browser &amp; Desktop
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Tampilkan pop-up pengingat otomatis di layar meskipun tab sedang tidak aktif.
                </span>
              </div>
              <label className="inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={draft.browserNotif}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, browserNotif: e.target.checked }))
                  }
                  className="sr-only peer"
                  aria-label="Aktifkan Notifikasi Browser dan Desktop"
                />
                <div className="relative w-11 h-6 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant peer-checked:bg-light-primary dark:peer-checked:bg-dark-primary transition-colors duration-state-change after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-light-surface-container-lowest dark:after:bg-dark-surface-container-lowest after:transition-transform peer-checked:after:translate-x-5" />
              </label>
            </div>

            {/* Toggle Row 2 */}
            <div className="py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Ringkasan Jadwal Harian via Email
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Kirim daftar tugas prioritas dan jadwal meeting setiap pagi.
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm shrink-0">
                <select
                  aria-label="Jam pengiriman email harian"
                  value={draft.dailyEmailTime}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      dailyEmailTime: e.target.value as NotificationSettings['dailyEmailTime'],
                    }))
                  }
                  className="px-gutter-sm py-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm tabular-nums"
                >
                  <option value="07:00">07:00 WIB</option>
                  <option value="08:00">08:00 WIB</option>
                  <option value="09:00">09:00 WIB</option>
                </select>
                <label className="inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.dailyEmailDigest}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        dailyEmailDigest: e.target.checked,
                      }))
                    }
                    className="sr-only peer"
                    aria-label="Aktifkan Ringkasan Jadwal Harian via Email"
                  />
                  <div className="relative w-11 h-6 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant peer-checked:bg-light-primary dark:peer-checked:bg-dark-primary transition-colors duration-state-change after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-light-surface-container-lowest dark:after:bg-dark-surface-container-lowest after:transition-transform peer-checked:after:translate-x-5" />
                </label>
              </div>
            </div>

            {/* Toggle Row 3 */}
            <div className="py-gutter-md last:pb-0 flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Suara Pengingat Lembut
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Putar nada singkat saat pengingat tugas atau meeting muncul.
                </span>
              </div>
              <label className="inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={draft.softSound}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, softSound: e.target.checked }))
                  }
                  className="sr-only peer"
                  aria-label="Aktifkan Suara Pengingat Lembut"
                />
                <div className="relative w-11 h-6 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant peer-checked:bg-light-primary dark:peer-checked:bg-dark-primary transition-colors duration-state-change after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-light-surface-container-lowest dark:after:bg-dark-surface-container-lowest after:transition-transform peer-checked:after:translate-x-5" />
              </label>
            </div>
          </div>
        </section>

        {/* Section 2: Pengingat Tugas & Deadline */}
        <section
          aria-labelledby="section-tasks"
          className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header className="flex items-center gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span
              className="material-symbols-outlined text-[20px] text-light-warning dark:text-dark-warning"
              aria-hidden="true"
            >
              alarm
            </span>
            <h3
              id="section-tasks"
              className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Pengingat Tugas &amp; Deadline
            </h3>
          </header>

          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Waktu Pengingat Bawaan Sebelum Deadline
              </span>
              <div
                className="flex flex-wrap items-center gap-gutter-sm"
                role="group"
                aria-label="Pilih waktu pengingat sebelum deadline"
              >
                {taskLeadOptions.map((option) => {
                  const active = draft.taskReminderLead === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, taskReminderLead: option }))
                      }
                      className={
                        active
                          ? 'px-gutter-md py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer'
                          : 'px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer'
                      }
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Pengingat Ulang Tugas Prioritas Tinggi
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Ingatkan kembali setiap 2 jam pada hari deadline jika tugas berlabel Tinggi belum selesai.
                </span>
              </div>
              <label className="inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={draft.highPriorityRepeat}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      highPriorityRepeat: e.target.checked,
                    }))
                  }
                  className="sr-only peer"
                  aria-label="Aktifkan Pengingat Ulang Tugas Prioritas Tinggi"
                />
                <div className="relative w-11 h-6 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant peer-checked:bg-light-primary dark:peer-checked:bg-dark-primary transition-colors duration-state-change after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-light-surface-container-lowest dark:after:bg-dark-surface-container-lowest after:transition-transform peer-checked:after:translate-x-5" />
              </label>
            </div>
          </div>
        </section>

        {/* Section 3: Pengingat Meeting & AI Assistant */}
        <section
          aria-labelledby="section-meetings"
          className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header className="flex items-center gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span
              className="material-symbols-outlined text-[20px] text-light-tertiary dark:text-dark-tertiary"
              aria-hidden="true"
            >
              videocam
            </span>
            <h3
              id="section-meetings"
              className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Pengingat Meeting &amp; AI Summary
            </h3>
          </header>

          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Ingatkan Sebelum Meeting Dimulai
              </span>
              <div
                className="flex flex-wrap items-center gap-gutter-sm"
                role="group"
                aria-label="Pilih waktu pengingat sebelum meeting"
              >
                {meetingLeadOptions.map((option) => {
                  const active = draft.meetingReminderLead === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          meetingReminderLead: option,
                        }))
                      }
                      className={
                        active
                          ? 'px-gutter-md py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer'
                          : 'px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer'
                      }
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Notifikasi Saat Ringkasan AI Selesai
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Beri tahu segera setelah transkrip rekaman audio dan action items selesai dibuat.
                </span>
              </div>
              <label className="inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={draft.aiSummaryNotif}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, aiSummaryNotif: e.target.checked }))
                  }
                  className="sr-only peer"
                  aria-label="Aktifkan Notifikasi Saat Ringkasan AI Selesai"
                />
                <div className="relative w-11 h-6 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant peer-checked:bg-light-primary dark:peer-checked:bg-dark-primary transition-colors duration-state-change after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-light-surface-container-lowest dark:after:bg-dark-surface-container-lowest after:transition-transform peer-checked:after:translate-x-5" />
              </label>
            </div>
          </div>
        </section>

        {/* Section 4: Jam Tenang (Quiet Hours) */}
        <section
          aria-labelledby="section-quiet"
          className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-[20px] text-light-secondary dark:text-dark-secondary"
                aria-hidden="true"
              >
                bedtime
              </span>
              <div className="flex flex-col">
                <h3
                  id="section-quiet"
                  className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Jam Tenang (Jangan Ganggu)
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Jeda semua notifikasi pengingat di luar jam kerja Anda.
                </p>
              </div>
            </div>
            <label className="inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={draft.quietHoursEnabled}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    quietHoursEnabled: e.target.checked,
                  }))
                }
                className="sr-only peer"
                aria-label="Aktifkan Jam Tenang"
              />
              <div className="relative w-11 h-6 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant peer-checked:bg-light-primary dark:peer-checked:bg-dark-primary transition-colors duration-state-change after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-light-surface-container-lowest dark:after:bg-dark-surface-container-lowest after:transition-transform peer-checked:after:translate-x-5" />
            </label>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-sm">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Mulai Jam Tenang
              </span>
              <input
                type="text"
                value={draft.quietStart}
                disabled={!draft.quietHoursEnabled}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, quietStart: e.target.value }))
                }
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md tabular-nums disabled:opacity-50"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Selesai Jam Tenang
              </span>
              <input
                type="text"
                value={draft.quietEnd}
                disabled={!draft.quietHoursEnabled}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, quietEnd: e.target.value }))
                }
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md tabular-nums disabled:opacity-50"
              />
            </label>
          </div>
        </section>

        {/* Isolated Destructive / Reset Zone */}
        <div className="pt-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Perubahan diterapkan langsung pada pengingat tugas dan meeting berikutnya.
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-error dark:text-dark-error hover:underline self-start sm:self-auto cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              restart_alt
            </span>
            <span>Kembalikan ke Pengaturan Awal</span>
          </button>
        </div>
      </main>
    </div>
  );
}
