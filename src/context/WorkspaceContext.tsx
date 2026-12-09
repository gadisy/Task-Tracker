import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  DEFAULT_SETTINGS,
  INITIAL_MEETINGS,
  INITIAL_REMINDERS,
  INITIAL_SCHEDULES,
  INITIAL_TASKS,
} from '../data/seedData';
import type {
  DeadlineGroup,
  MeetingActionItem,
  MeetingNote,
  NotificationSettings,
  Priority,
  ReminderItem,
  ScheduledMeeting,
  TaskItem,
  WorkspaceView,
} from '../types';
import { playSoftReminderChime } from '../utils/sound';

const STORAGE_KEYS = {
  theme: 'taskpulse_theme',
  tasks: 'taskpulse_tasks_v1',
  meetings: 'taskpulse_meetings_v1',
  schedules: 'taskpulse_schedules_v1',
  reminders: 'taskpulse_reminders_v1',
  settings: 'taskpulse_settings_v1',
};

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

function formatCurrentWibTime(): string {
  try {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm} WIB`;
  } catch {
    return 'Baru saja';
  }
}

export interface ToastMessage {
  title: string;
  body: string;
}

interface WorkspaceContextValue {
  view: WorkspaceView;
  setView: (view: WorkspaceView) => void;
  isDark: boolean;
  toggleTheme: () => void;
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  tasks: TaskItem[];
  meetings: MeetingNote[];
  schedules: ScheduledMeeting[];
  reminders: ReminderItem[];
  settings: NotificationSettings;
  toast: ToastMessage | null;
  dismissToast: () => void;
  showReminderToast: (title: string, body: string) => void;
  feedbackBanner: { text: string; tone: 'success' | 'error' } | null;
  showFeedbackBanner: (text: string, tone?: 'success' | 'error') => void;
  addTask: (input: {
    title: string;
    priority: Priority;
    deadline: string;
    deadlineGroup?: DeadlineGroup;
    reminder?: string;
  }) => Promise<void>;
  toggleTask: (taskId: string) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  addMeeting: (input: {
    title: string;
    timestampLabel: string;
    fileMeta?: string;
    summary: string;
    transcript?: string;
    actionItems: { title: string; priority: Priority }[];
    defaultExpanded?: boolean;
  }) => Promise<void>;
  convertActionItemToTask: (meetingId: string, actionItemId: string) => Promise<void>;
  addSchedule: (input: {
    title: string;
    dateLabel: string;
    timeLabel: string;
    location: string;
    reminderLead: string;
  }) => Promise<void>;
  deleteSchedule: (scheduleId: string) => Promise<void>;
  saveSettings: (next: NotificationSettings) => Promise<void>;
  resetSettings: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<WorkspaceView>('dashboard');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authBusy, setAuthBusy] = useState<boolean>(false);

  const [tasks, setTasks] = useState<TaskItem[]>(() =>
    readLocalJson<TaskItem[]>(STORAGE_KEYS.tasks, INITIAL_TASKS),
  );
  const [meetings, setMeetings] = useState<MeetingNote[]>(() =>
    readLocalJson<MeetingNote[]>(STORAGE_KEYS.meetings, INITIAL_MEETINGS),
  );
  const [schedules, setSchedules] = useState<ScheduledMeeting[]>(() =>
    readLocalJson<ScheduledMeeting[]>(STORAGE_KEYS.schedules, INITIAL_SCHEDULES),
  );
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    readLocalJson<ReminderItem[]>(STORAGE_KEYS.reminders, INITIAL_REMINDERS),
  );
  const [settings, setSettings] = useState<NotificationSettings>(() =>
    readLocalJson<NotificationSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  );

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    text: string;
    tone: 'success' | 'error';
  } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    writeLocalJson(STORAGE_KEYS.tasks, tasks);
  }, [tasks]);

  useEffect(() => {
    writeLocalJson(STORAGE_KEYS.meetings, meetings);
  }, [meetings]);

  useEffect(() => {
    writeLocalJson(STORAGE_KEYS.schedules, schedules);
  }, [schedules]);

  useEffect(() => {
    writeLocalJson(STORAGE_KEYS.reminders, reminders);
  }, [reminders]);

  useEffect(() => {
    writeLocalJson(STORAGE_KEYS.settings, settings);
  }, [settings]);

  const showFeedbackBanner = useCallback(
    (text: string, tone: 'success' | 'error' = 'success') => {
      setFeedbackBanner({ text, tone });
    },
    [],
  );

  useEffect(() => {
    if (!feedbackBanner) return;
    const t = window.setTimeout(() => setFeedbackBanner(null), 5000);
    return () => window.clearTimeout(t);
  }, [feedbackBanner]);

  const showReminderToast = useCallback(
    (title: string, body: string) => {
      setToast({ title, body });
      if (settings.softSound) {
        playSoftReminderChime();
      }
      if (
        settings.browserNotif &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, { body });
        } catch {
          // ignore
        }
      }
    },
    [settings.browserNotif, settings.softSound],
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;

    const ensureUserProfileAndSeed = async () => {
      const userDocRef = doc(db, 'users', uid);
      try {
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
          const batch = writeBatch(db);
          batch.set(userDocRef, {
            uid,
            displayName: (user.displayName || 'Pengguna').slice(0, 120),
            email: (user.email || '').slice(0, 200),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          const seedTasks = tasks.slice(0, 6);
          for (const t of seedTasks) {
            const safeId = t.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
            batch.set(doc(db, 'users', uid, 'tasks', safeId), {
              id: safeId,
              ownerId: uid,
              title: t.title.slice(0, 300),
              deadline: t.deadline.slice(0, 100),
              deadlineGroup: t.deadlineGroup,
              reminder: (t.reminder ?? '').slice(0, 60),
              priority: t.priority,
              completed: Boolean(t.completed),
              completedAtLabel: (t.completedAtLabel ?? '').slice(0, 80),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }

          const seedMeetings = meetings.slice(0, 4);
          for (const m of seedMeetings) {
            const safeId = m.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
            batch.set(doc(db, 'users', uid, 'meetings', safeId), {
              id: safeId,
              ownerId: uid,
              title: m.title.slice(0, 200),
              timestampLabel: m.timestampLabel.slice(0, 120),
              fileMeta: (m.fileMeta ?? '').slice(0, 60),
              summary: m.summary.slice(0, 2000),
              transcript: (m.transcript ?? '').slice(0, 30000),
              actionItems: m.actionItems.slice(0, 20),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }

          const seedSchedules = schedules.slice(0, 4);
          for (const s of seedSchedules) {
            const safeId = s.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
            batch.set(doc(db, 'users', uid, 'schedules', safeId), {
              id: safeId,
              ownerId: uid,
              title: s.title.slice(0, 200),
              timeLabel: s.timeLabel.slice(0, 60),
              dateLabel: s.dateLabel.slice(0, 60),
              location: s.location.slice(0, 120),
              reminderLead: s.reminderLead.slice(0, 60),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }

          batch.set(doc(db, 'users', uid, 'settings', 'notifications'), {
            ownerId: uid,
            browserNotif: settings.browserNotif,
            dailyEmailDigest: settings.dailyEmailDigest,
            dailyEmailTime: settings.dailyEmailTime,
            softSound: settings.softSound,
            taskReminderLead: settings.taskReminderLead,
            highPriorityRepeat: settings.highPriorityRepeat,
            meetingReminderLead: settings.meetingReminderLead,
            aiSummaryNotif: settings.aiSummaryNotif,
            quietHoursEnabled: settings.quietHoursEnabled,
            quietStart: settings.quietStart.slice(0, 30),
            quietEnd: settings.quietEnd.slice(0, 30),
            updatedAt: serverTimestamp(),
          });

          await batch.commit();
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    };

    ensureUserProfileAndSeed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user?.uid]);

  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;

    const tasksPath = `users/${uid}/tasks`;
    const tasksQuery = query(
      collection(db, tasksPath),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const unsubTasks = onSnapshot(
      tasksQuery,
      (snapshot) => {
        if (snapshot.empty) {
          setTasks([]);
          return;
        }
        const loaded: TaskItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id ?? d.id),
            title: String(data.title ?? ''),
            deadline: String(data.deadline ?? 'Hari ini'),
            deadlineGroup: data.deadlineGroup === 'week' ? 'week' : 'today',
            reminder: data.reminder ? String(data.reminder) : undefined,
            priority:
              data.priority === 'Tinggi' || data.priority === 'Rendah'
                ? data.priority
                : 'Sedang',
            completed: Boolean(data.completed),
            completedAtLabel: data.completedAtLabel
              ? String(data.completedAtLabel)
              : undefined,
          };
        });
        setTasks(loaded);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, tasksPath);
      },
    );

    const meetingsPath = `users/${uid}/meetings`;
    const meetingsQuery = query(
      collection(db, meetingsPath),
      orderBy('createdAt', 'desc'),
      limit(30),
    );
    const unsubMeetings = onSnapshot(
      meetingsQuery,
      (snapshot) => {
        const loaded: MeetingNote[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id ?? d.id),
            title: String(data.title ?? ''),
            timestampLabel: String(data.timestampLabel ?? ''),
            fileMeta: data.fileMeta ? String(data.fileMeta) : undefined,
            summary: String(data.summary ?? ''),
            transcript: data.transcript ? String(data.transcript) : undefined,
            actionItems: Array.isArray(data.actionItems)
              ? data.actionItems.map((item: Partial<MeetingActionItem>, idx: number) => ({
                  id: String(item.id ?? `${d.id}_ai_${idx}`),
                  title: String(item.title ?? ''),
                  priority:
                    item.priority === 'Tinggi' || item.priority === 'Rendah'
                      ? item.priority
                      : 'Sedang',
                  converted: Boolean(item.converted),
                }))
              : [],
          };
        });
        setMeetings(loaded);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, meetingsPath);
      },
    );

    const schedulesPath = `users/${uid}/schedules`;
    const schedulesQuery = query(
      collection(db, schedulesPath),
      orderBy('createdAt', 'desc'),
      limit(30),
    );
    const unsubSchedules = onSnapshot(
      schedulesQuery,
      (snapshot) => {
        const loaded: ScheduledMeeting[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id ?? d.id),
            title: String(data.title ?? ''),
            timeLabel: String(data.timeLabel ?? ''),
            dateLabel: String(data.dateLabel ?? ''),
            location: String(data.location ?? 'Ruang Meet'),
            reminderLead: String(data.reminderLead ?? '15 menit sebelumnya'),
          };
        });
        setSchedules(loaded);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, schedulesPath);
      },
    );

    const settingsPath = `users/${uid}/settings/notifications`;
    const unsubSettings = onSnapshot(
      doc(db, settingsPath),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        setSettings({
          browserNotif: Boolean(data.browserNotif),
          dailyEmailDigest: Boolean(data.dailyEmailDigest),
          dailyEmailTime:
            data.dailyEmailTime === '07:00' || data.dailyEmailTime === '09:00'
              ? data.dailyEmailTime
              : '08:00',
          softSound: Boolean(data.softSound),
          taskReminderLead:
            data.taskReminderLead === '30 menit sebelumnya' ||
            data.taskReminderLead === '1 hari sebelumnya'
              ? data.taskReminderLead
              : '1 jam sebelumnya',
          highPriorityRepeat: Boolean(data.highPriorityRepeat),
          meetingReminderLead:
            data.meetingReminderLead === '10 menit' ||
            data.meetingReminderLead === '30 menit'
              ? data.meetingReminderLead
              : '15 menit',
          aiSummaryNotif: Boolean(data.aiSummaryNotif),
          quietHoursEnabled: Boolean(data.quietHoursEnabled),
          quietStart: String(data.quietStart ?? '21:00 WIB'),
          quietEnd: String(data.quietEnd ?? '07:00 WIB'),
        });
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, settingsPath);
      },
    );

    return () => {
      unsubTasks();
      unsubMeetings();
      unsubSchedules();
      unsubSettings();
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      showFeedbackBanner('Berhasil terhubung ke akun Google. Data disinkronkan ke cloud.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      showFeedbackBanner(msg, 'error');
    } finally {
      setAuthBusy(false);
    }
  }, [showFeedbackBanner]);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      showFeedbackBanner('Anda keluar dari sinkronisasi cloud. Mode lokal aktif.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal keluar.';
      showFeedbackBanner(msg, 'error');
    } finally {
      setAuthBusy(false);
    }
  }, [showFeedbackBanner]);

  const addTask = useCallback(
    async (input: {
      title: string;
      priority: Priority;
      deadline: string;
      deadlineGroup?: DeadlineGroup;
      reminder?: string;
    }) => {
      const id = generateId('task');
      const inferredGroup: DeadlineGroup =
        input.deadlineGroup ??
        (/hari ini|today|sekarang/i.test(input.deadline) ? 'today' : 'week');

      const newTask: TaskItem = {
        id,
        title: input.title.trim().slice(0, 300),
        priority: input.priority,
        deadline: (input.deadline.trim() || 'Hari ini').slice(0, 100),
        deadlineGroup: inferredGroup,
        reminder: input.reminder?.trim() ? input.reminder.trim().slice(0, 60) : undefined,
        completed: false,
      };

      setTasks((prev) => [newTask, ...prev]);

      if (newTask.reminder) {
        setReminders((prev) => [
          {
            id: generateId('rem'),
            title: newTask.title,
            subtitle: `Pengingat pukul ${newTask.reminder}`,
            icon: 'alarm',
          },
          ...prev,
        ]);
      }

      if (user) {
        const path = `users/${user.uid}/tasks/${id}`;
        try {
          await setDoc(doc(db, path), {
            id,
            ownerId: user.uid,
            title: newTask.title,
            deadline: newTask.deadline,
            deadlineGroup: newTask.deadlineGroup,
            reminder: newTask.reminder ?? '',
            priority: newTask.priority,
            completed: false,
            completedAtLabel: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
    },
    [user],
  );

  const toggleTask = useCallback(
    async (taskId: string) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target) return;
      const nextCompleted = !target.completed;
      const completedAtLabel = nextCompleted
        ? `Selesai pukul ${formatCurrentWibTime()}`
        : undefined;

      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? { ...t, completed: nextCompleted, completedAtLabel }
            : t,
        ),
      );

      if (user) {
        const path = `users/${user.uid}/tasks/${taskId}`;
        try {
          await updateDoc(doc(db, path), {
            completed: nextCompleted,
            completedAtLabel: completedAtLabel ?? '',
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [tasks, user],
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      if (user) {
        const path = `users/${user.uid}/tasks/${taskId}`;
        try {
          await deleteDoc(doc(db, path));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      }
    },
    [user],
  );

  const addMeeting = useCallback(
    async (input: {
      title: string;
      timestampLabel: string;
      fileMeta?: string;
      summary: string;
      transcript?: string;
      actionItems: { title: string; priority: Priority }[];
      defaultExpanded?: boolean;
    }) => {
      const id = generateId('meeting');
      const items: MeetingActionItem[] = input.actionItems.slice(0, 20).map((item, idx) => ({
        id: `${id}_ai_${idx}`,
        title: item.title.slice(0, 240),
        priority: item.priority,
        converted: false,
      }));

      const newMeeting: MeetingNote = {
        id,
        title: input.title.trim().slice(0, 200),
        timestampLabel: input.timestampLabel.slice(0, 120),
        fileMeta: input.fileMeta?.slice(0, 60),
        summary: input.summary.slice(0, 2000),
        transcript: input.transcript?.slice(0, 30000),
        actionItems: items,
        defaultExpanded: input.defaultExpanded,
      };

      setMeetings((prev) => [newMeeting, ...prev]);

      if (settings.aiSummaryNotif) {
        showReminderToast(
          'Hasil Meeting AI Siap',
          `${newMeeting.title}: transkrip teks & kesimpulan sudah tampil di layar.`,
        );
      }

      if (user) {
        const path = `users/${user.uid}/meetings/${id}`;
        try {
          await setDoc(doc(db, path), {
            id,
            ownerId: user.uid,
            title: newMeeting.title,
            timestampLabel: newMeeting.timestampLabel,
            fileMeta: newMeeting.fileMeta ?? '',
            summary: newMeeting.summary,
            transcript: newMeeting.transcript ?? '',
            actionItems: items,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
    },
    [settings.aiSummaryNotif, showReminderToast, user],
  );

  const convertActionItemToTask = useCallback(
    async (meetingId: string, actionItemId: string) => {
      const meeting = meetings.find((m) => m.id === meetingId);
      if (!meeting) return;
      const item = meeting.actionItems.find((a) => a.id === actionItemId);
      if (!item || item.converted) return;

      const updatedItems = meeting.actionItems.map((a) =>
        a.id === actionItemId ? { ...a, converted: true } : a,
      );

      setMeetings((prev) =>
        prev.map((m) =>
          m.id === meetingId ? { ...m, actionItems: updatedItems } : m,
        ),
      );

      await addTask({
        title: item.title,
        priority: item.priority,
        deadline: 'Besok, 10:00 WIB',
        deadlineGroup: 'week',
        reminder: '09:00 WIB',
      });

      if (user) {
        const path = `users/${user.uid}/meetings/${meetingId}`;
        try {
          await updateDoc(doc(db, path), {
            actionItems: updatedItems,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [addTask, meetings, user],
  );

  const addSchedule = useCallback(
    async (input: {
      title: string;
      dateLabel: string;
      timeLabel: string;
      location: string;
      reminderLead: string;
    }) => {
      const id = generateId('sched');
      const newSched: ScheduledMeeting = {
        id,
        title: input.title.trim().slice(0, 200),
        dateLabel: (input.dateLabel.trim() || 'Hari ini').slice(0, 60),
        timeLabel: (input.timeLabel.trim() || '14:00 WIB').slice(0, 60),
        location: (input.location.trim() || 'Ruang Meet').slice(0, 120),
        reminderLead: (input.reminderLead.trim() || '15 menit sebelumnya').slice(0, 60),
      };

      setSchedules((prev) => [newSched, ...prev]);

      setReminders((prev) => [
        {
          id: generateId('rem'),
          title: `Meeting ${newSched.title}`,
          subtitle: `${newSched.dateLabel}, ${newSched.timeLabel} (${newSched.reminderLead})`,
          icon: 'event',
        },
        ...prev,
      ]);

      if (user) {
        const path = `users/${user.uid}/schedules/${id}`;
        try {
          await setDoc(doc(db, path), {
            id,
            ownerId: user.uid,
            title: newSched.title,
            dateLabel: newSched.dateLabel,
            timeLabel: newSched.timeLabel,
            location: newSched.location,
            reminderLead: newSched.reminderLead,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
    },
    [user],
  );

  const deleteSchedule = useCallback(
    async (scheduleId: string) => {
      setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
      if (user) {
        const path = `users/${user.uid}/schedules/${scheduleId}`;
        try {
          await deleteDoc(doc(db, path));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      }
    },
    [user],
  );

  const saveSettings = useCallback(
    async (next: NotificationSettings) => {
      setSettings(next);
      if (user) {
        const path = `users/${user.uid}/settings/notifications`;
        try {
          await setDoc(doc(db, path), {
            ownerId: user.uid,
            browserNotif: next.browserNotif,
            dailyEmailDigest: next.dailyEmailDigest,
            dailyEmailTime: next.dailyEmailTime,
            softSound: next.softSound,
            taskReminderLead: next.taskReminderLead,
            highPriorityRepeat: next.highPriorityRepeat,
            meetingReminderLead: next.meetingReminderLead,
            aiSummaryNotif: next.aiSummaryNotif,
            quietHoursEnabled: next.quietHoursEnabled,
            quietStart: next.quietStart.slice(0, 30),
            quietEnd: next.quietEnd.slice(0, 30),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
    },
    [user],
  );

  const resetSettings = useCallback(async () => {
    await saveSettings(DEFAULT_SETTINGS);
  }, [saveSettings]);

  return (
    <WorkspaceContext.Provider
      value={{
        view,
        setView,
        isDark,
        toggleTheme,
        user,
        authReady,
        authBusy,
        signInWithGoogle,
        signOutUser,
        tasks,
        meetings,
        schedules,
        reminders,
        settings,
        toast,
        dismissToast,
        showReminderToast,
        feedbackBanner,
        showFeedbackBanner,
        addTask,
        toggleTask,
        deleteTask,
        addMeeting,
        convertActionItemToTask,
        addSchedule,
        deleteSchedule,
        saveSettings,
        resetSettings,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within WorkspaceProvider');
  }
  return ctx;
}
