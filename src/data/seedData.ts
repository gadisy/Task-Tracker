import type {
  MeetingNote,
  NotificationSettings,
  ReminderItem,
  ScheduledMeeting,
  TaskItem,
} from '../types';

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 'task_1',
    title: 'Finalisasi laporan anggaran Q4 untuk direksi',
    deadline: 'Hari ini, 17:00 WIB',
    deadlineGroup: 'today',
    reminder: '15:00 WIB',
    priority: 'Tinggi',
    completed: false,
  },
  {
    id: 'task_2',
    title: 'Siapkan materi presentasi evaluasi kampanye',
    deadline: 'Hari ini, 13:30 WIB',
    deadlineGroup: 'today',
    reminder: '12:30 WIB',
    priority: 'Sedang',
    completed: false,
  },
  {
    id: 'task_3',
    title: 'Konfirmasi jadwal onboarding vendor baru',
    deadline: 'Besok, 11:00 WIB',
    deadlineGroup: 'week',
    priority: 'Sedang',
    completed: false,
  },
  {
    id: 'task_4',
    title: 'Rapikan folder dokumen arsip proyek November',
    deadline: 'Jumat, 12 Des',
    deadlineGroup: 'week',
    priority: 'Rendah',
    completed: false,
  },
  {
    id: 'task_5',
    title: 'Kirim notulensi rapat mingguan ke tim operasional',
    deadline: 'Hari ini, 09:15 WIB',
    deadlineGroup: 'today',
    priority: 'Sedang',
    completed: true,
    completedAtLabel: 'Selesai pukul 09:15 WIB',
  },
];

export const INITIAL_SCHEDULES: ScheduledMeeting[] = [
  {
    id: 'sched_1',
    title: 'Evaluasi Kampanye Q4',
    timeLabel: '14:00 WIB',
    dateLabel: 'Hari ini',
    location: 'Ruang Meet',
    reminderLead: '15 menit sebelumnya',
  },
];

export const INITIAL_MEETINGS: MeetingNote[] = [
  {
    id: 'meeting_1',
    title: 'Sinkronisasi Produk Q4',
    timestampLabel: 'Hari ini, 10:00 WIB • Rekaman 42 mnt',
    fileMeta: 'Audio • 42 mnt',
    summary:
      'Peluncuran fitur pengingat otomatis disepakati pada Jumat ini. Tim pemasaran akan menyiapkan panduan singkat untuk pengguna baru.',
    transcript:
      '00:12 Raka: Kita pastikan pengingat otomatis aktif sebelum rilis Jumat. Tolong tim CS diberi akses uji coba besok siang.\n04:45 Sari: Siap, saya juga akan perbarui FAQ agar pengguna non-IT langsung paham cara merekam rapat.',
    actionItems: [
      {
        id: 'ai_1_1',
        title: 'Bagikan tautan uji coba ke tim CS sebelum Kamis',
        priority: 'Tinggi',
        converted: false,
      },
      {
        id: 'ai_1_2',
        title: 'Perbarui FAQ panduan pengguna di halaman bantuan',
        priority: 'Sedang',
        converted: false,
      },
    ],
  },
  {
    id: 'meeting_2',
    title: 'Review Desain Mingguan',
    timestampLabel: 'Kemarin, 15:30 WIB • Catatan Teks',
    summary:
      'Tata letak dashboard disederhanakan menjadi 2 kolom agar mudah dipindai, dengan tombol ganti tema di pojok kanan atas.',
    actionItems: [
      {
        id: 'ai_2_1',
        title: 'Kirim tautan prototipe ke stakeholder untuk ulasan akhir',
        priority: 'Rendah',
        converted: false,
      },
    ],
  },
];

export const INITIAL_REMINDERS: ReminderItem[] = [
  {
    id: 'rem_1',
    title: 'Finalisasi laporan anggaran Q4',
    subtitle: 'Pengingat pukul 15:00 WIB',
    icon: 'alarm',
  },
  {
    id: 'rem_2',
    title: 'Meeting Evaluasi Kampanye Q4',
    subtitle: 'Mulai pukul 14:00 WIB (30 mnt lagi)',
    icon: 'event',
  },
];

export const DEFAULT_SETTINGS: NotificationSettings = {
  browserNotif: true,
  dailyEmailDigest: true,
  dailyEmailTime: '08:00',
  softSound: false,
  taskReminderLead: '1 jam sebelumnya',
  highPriorityRepeat: true,
  meetingReminderLead: '15 menit',
  aiSummaryNotif: true,
  quietHoursEnabled: true,
  quietStart: '21:00 WIB',
  quietEnd: '07:00 WIB',
};
