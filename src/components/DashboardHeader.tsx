import { useEffect, useRef, useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';

interface DashboardHeaderProps {
  onOpenRecordModal: () => void;
  onOpenScheduleModal: () => void;
  onOpenTaskModal: () => void;
}

export function DashboardHeader({
  onOpenRecordModal,
  onOpenScheduleModal,
  onOpenTaskModal,
}: DashboardHeaderProps) {
  const {
    isDark,
    toggleTheme,
    reminders,
    showReminderToast,
    setView,
    user,
    authBusy,
    signInWithGoogle,
    signOutUser,
  } = useWorkspace();

  const [popoverOpen, setPopoverOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const bellRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        bellRef.current &&
        !bellRef.current.contains(e.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const ownerName = user?.displayName ? user.displayName.split(' ')[0] : 'gadisyalwa';
  const workspaceSubtitle = user
    ? `Selasa, 8 Desember 2026 • ${ownerName} • Tersinkronisasi Cloud`
    : 'Selasa, 8 Desember 2026 • Ruang Kerja Pribadi';

  const handleRequestBrowserNotif = async () => {
    if (typeof Notification !== 'undefined' && Notification.requestPermission) {
      try {
        const perm = await Notification.requestPermission();
        showReminderToast(
          perm === 'granted' ? 'Notifikasi Aktif' : 'Notifikasi Dalam Aplikasi Aktif',
          perm === 'granted'
            ? 'Pengingat deadline tugas dan jadwal meeting akan muncul otomatis.'
            : 'Pengingat akan ditampilkan langsung di pojok layar Anda.',
        );
      } catch {
        showReminderToast(
          'Notifikasi Dalam Aplikasi Aktif',
          'Pengingat akan ditampilkan langsung di pojok layar Anda.',
        );
      }
    } else {
      showReminderToast(
        'Notifikasi Dalam Aplikasi Aktif',
        'Pengingat akan ditampilkan langsung di pojok layar Anda.',
      );
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-md">
        {/* Brand & Sapaan Singkat */}
        <div className="flex items-center gap-gutter-md">
          <div className="w-10 h-10 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              checklist_rtl
            </span>
          </div>
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
              Task Tracker {ownerName}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {workspaceSubtitle}
            </p>
          </div>
        </div>

        {/* Aksi Header */}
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

          {/* Notification Bell (Reminder Popover) */}
          <div className="relative">
            <button
              ref={bellRef}
              type="button"
              onClick={() => setPopoverOpen((prev) => !prev)}
              aria-label="Lihat pengingat jadwal dan deadline"
              aria-expanded={popoverOpen}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                notifications
              </span>
              {reminders.length > 0 && (
                <span
                  className="absolute top-2 right-2 w-2 h-2 rounded-full bg-light-error dark:bg-dark-error"
                  aria-hidden="true"
                />
              )}
            </button>

            {popoverOpen && (
              <div
                ref={popoverRef}
                role="region"
                aria-label="Daftar Pengingat Aktif"
                className="absolute right-0 mt-gutter-sm w-80 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md z-40 shadow-lg"
              >
                <div className="flex items-center justify-between gap-gutter-sm mb-gutter-sm pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Pengingat Hari Ini
                  </span>
                  <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container tabular-nums">
                    {reminders.length} aktif
                  </span>
                </div>

                <ul className="flex flex-col gap-gutter-sm mb-gutter-sm max-h-60 overflow-y-auto">
                  {reminders.map((rem) => (
                    <li
                      key={rem.id}
                      className="flex items-start gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high"
                    >
                      <span
                        className={`material-symbols-outlined text-[18px] shrink-0 mt-0.5 ${
                          rem.icon === 'alarm'
                            ? 'text-light-warning dark:text-dark-warning'
                            : 'text-light-primary dark:text-dark-primary'
                        }`}
                        aria-hidden="true"
                      >
                        {rem.icon}
                      </span>
                      <div className="flex flex-col">
                        <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                          {rem.title}
                        </span>
                        <span className="font-body text-body-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {rem.subtitle}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <button
                    type="button"
                    onClick={handleRequestBrowserNotif}
                    className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      notifications_active
                    </span>
                    <span>Aktifkan Notifikasi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPopoverOpen(false);
                      showReminderToast(
                        'Pengingat Tugas & Meeting',
                        'Finalisasi laporan anggaran Q4 jatuh tempo pukul 17:00 WIB.',
                      );
                    }}
                    className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                  >
                    Uji Pengingat
                  </button>
                </div>

                <div className="pt-gutter-sm mt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <button
                    type="button"
                    onClick={() => {
                      setPopoverOpen(false);
                      setView('settings');
                    }}
                    className="w-full inline-flex items-center justify-center gap-gutter-xs py-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:opacity-90 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      tune
                    </span>
                    <span>Pengaturan Notifikasi &amp; Pengingat</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Direct Settings Navigation */}
          <button
            type="button"
            onClick={() => setView('settings')}
            aria-label="Pengaturan Notifikasi dan Pengingat"
            title="Pengaturan Notifikasi & Pengingat"
            className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              settings
            </span>
          </button>

          {/* Cloud Sync / Google Auth */}
          {user ? (
            <button
              type="button"
              onClick={signOutUser}
              disabled={authBusy}
              title={`Tersinkronisasi sebagai ${user.email || user.displayName}. Klik untuk keluar.`}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-sm min-h-[40px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-light-success dark:text-dark-success" aria-hidden="true">
                cloud_done
              </span>
              <span className="font-label text-label-md hidden sm:inline">Keluar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={authBusy}
              title="Masuk dengan Google untuk sinkronisasi cloud"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-sm min-h-[40px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary" aria-hidden="true">
                cloud_sync
              </span>
              <span className="font-label text-label-md hidden sm:inline">
                {authBusy ? 'Menghubungkan...' : 'Simpan ke Cloud'}
              </span>
            </button>
          )}

          {/* Rekam Meeting */}
          <button
            type="button"
            onClick={onOpenRecordModal}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-light-error dark:text-dark-error" aria-hidden="true">
              mic
            </span>
            <span className="font-label text-label-lg">Rekam Meeting</span>
          </button>

          {/* Tambah Jadwal Meeting (replaces Upload Meeting) */}
          <button
            type="button"
            onClick={onOpenScheduleModal}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-light-tertiary dark:text-dark-tertiary" aria-hidden="true">
              event_available
            </span>
            <span className="font-label text-label-lg">Tambah Jadwal</span>
          </button>

          {/* + Tambah Tugas */}
          <button
            type="button"
            onClick={onOpenTaskModal}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">Tambah Tugas</span>
          </button>
        </div>
      </div>
    </header>
  );
}
