export type Priority = 'Tinggi' | 'Sedang' | 'Rendah';

export type DeadlineGroup = 'today' | 'week';

export type TaskFilter = 'all' | 'today' | 'week';

export type WorkspaceView = 'dashboard' | 'settings';

export interface TaskItem {
  id: string;
  title: string;
  deadline: string;
  deadlineGroup: DeadlineGroup;
  reminder?: string;
  priority: Priority;
  completed: boolean;
  completedAtLabel?: string;
}

export interface MeetingActionItem {
  id: string;
  title: string;
  priority: Priority;
  converted: boolean;
}

export interface MeetingNote {
  id: string;
  title: string;
  timestampLabel: string;
  fileMeta?: string;
  summary: string;
  transcript?: string;
  actionItems: MeetingActionItem[];
  defaultExpanded?: boolean;
}

export interface ScheduledMeeting {
  id: string;
  title: string;
  timeLabel: string;
  dateLabel: string;
  location: string;
  reminderLead: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  subtitle: string;
  icon: 'alarm' | 'event';
}

export interface NotificationSettings {
  browserNotif: boolean;
  dailyEmailDigest: boolean;
  dailyEmailTime: '07:00' | '08:00' | '09:00';
  softSound: boolean;
  taskReminderLead: '30 menit sebelumnya' | '1 jam sebelumnya' | '1 hari sebelumnya';
  highPriorityRepeat: boolean;
  meetingReminderLead: '10 menit' | '15 menit' | '30 menit';
  aiSummaryNotif: boolean;
  quietHoursEnabled: boolean;
  quietStart: string;
  quietEnd: string;
}
