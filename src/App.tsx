import { useState } from 'react';
import { DashboardHeader } from './components/DashboardHeader';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MeetingAiBar } from './components/MeetingAiBar';
import { MeetingNotesSection } from './components/MeetingNotesSection';
import { NotificationSettingsPage } from './components/NotificationSettingsPage';
import { RecordMeetingModal } from './components/RecordMeetingModal';
import { ReminderToast } from './components/ReminderToast';
import { ScheduleMeetingModal } from './components/ScheduleMeetingModal';
import { SummaryCards } from './components/SummaryCards';
import { TaskListSection } from './components/TaskListSection';
import { TaskModal } from './components/TaskModal';
import { useWorkspace, WorkspaceProvider } from './context/WorkspaceContext';

function TaskPulseShell() {
  const { view } = useWorkspace();
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [recordPresetTitle, setRecordPresetTitle] = useState<string | undefined>(undefined);

  const openRecordModal = (presetTitle?: string) => {
    setRecordPresetTitle(presetTitle);
    setRecordModalOpen(true);
  };

  if (view === 'settings') {
    return (
      <>
        <NotificationSettingsPage />
        <ReminderToast />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <DashboardHeader
        onOpenRecordModal={() => openRecordModal()}
        onOpenScheduleModal={() => setScheduleModalOpen(true)}
        onOpenTaskModal={() => setTaskModalOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
        <SummaryCards />
        <MeetingAiBar onOpenRecordModal={() => openRecordModal()} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <TaskListSection onOpenTaskModal={() => setTaskModalOpen(true)} />
          <MeetingNotesSection
            onStartRecordWithTitle={(title) => openRecordModal(title)}
            onOpenScheduleModal={() => setScheduleModalOpen(true)}
          />
        </div>
      </main>

      <TaskModal open={taskModalOpen} onClose={() => setTaskModalOpen(false)} />
      <ScheduleMeetingModal
        open={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
      />
      <RecordMeetingModal
        open={recordModalOpen}
        initialTitle={recordPresetTitle}
        onClose={() => setRecordModalOpen(false)}
      />
      <ReminderToast />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WorkspaceProvider>
        <TaskPulseShell />
      </WorkspaceProvider>
    </ErrorBoundary>
  );
}
