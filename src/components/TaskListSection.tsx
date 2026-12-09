import { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import type { Priority, TaskFilter } from '../types';

function priorityBadgeClasses(priority: Priority, completed: boolean): string {
  if (completed) {
    return 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant';
  }
  if (priority === 'Tinggi') {
    return 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container';
  }
  if (priority === 'Rendah') {
    return 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container';
  }
  return 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container';
}

export function TaskListSection({ onOpenTaskModal }: { onOpenTaskModal: () => void }) {
  const { tasks, toggleTask, deleteTask } = useWorkspace();
  const [filter, setFilter] = useState<TaskFilter>('all');

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'all') return true;
    return task.deadlineGroup === filter;
  });

  const filterButtons: { key: TaskFilter; label: string }[] = [
    { key: 'all', label: 'Semua' },
    { key: 'today', label: 'Hari Ini' },
    { key: 'week', label: 'Minggu Ini' },
  ];

  return (
    <section aria-label="Daftar Tugas" className="lg:col-span-7 flex flex-col gap-gutter-md">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Daftar Tugas
        </h2>

        {/* Filter Tenggat Waktu */}
        <div
          className="flex flex-wrap items-center gap-gutter-xs"
          role="group"
          aria-label="Filter tenggat waktu tugas"
        >
          {filterButtons.map((btn) => {
            const active = filter === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(btn.key)}
                className={
                  active
                    ? 'inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer'
                    : 'inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer'
                }
              >
                <span className="font-label text-label-md">{btn.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Task List Container */}
      <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
        {filteredTasks.length === 0 ? (
          <div className="p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[32px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            >
              task_alt
            </span>
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Belum ada tugas di kategori ini
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
              Tambahkan tugas baru secara manual atau gunakan AI Quick Task Generator di atas.
            </p>
            <button
              type="button"
              onClick={onOpenTaskModal}
              className="mt-gutter-xs inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                add
              </span>
              <span>Tambah Tugas</span>
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="group p-gutter-md flex items-start justify-between gap-gutter-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
            >
              <label className="flex items-start gap-gutter-md cursor-pointer flex-1 min-w-0">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  className="mt-0.5 w-5 h-5 rounded-sm border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low accent-light-primary dark:accent-dark-primary cursor-pointer shrink-0"
                />
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span
                    className={`font-title text-title-md break-words ${
                      task.completed
                        ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {task.title}
                  </span>
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    {task.completed && task.completedAtLabel ? (
                      <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          check_circle
                        </span>
                        {task.completedAtLabel}
                      </span>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                            calendar_today
                          </span>
                          {task.deadline}
                        </span>
                        {task.reminder && (
                          <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm tabular-nums text-light-primary dark:text-dark-primary">
                            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                              alarm
                            </span>
                            {task.reminder}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </label>

              <div className="flex items-center gap-gutter-xs shrink-0">
                <span
                  className={`px-gutter-sm py-gutter-xs rounded-full ${priorityBadgeClasses(
                    task.priority,
                    task.completed,
                  )} font-label text-label-md whitespace-nowrap`}
                >
                  {task.completed ? 'Selesai' : task.priority}
                </span>
                <button
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Hapus tugas ${task.title}`}
                  title="Hapus tugas"
                  className="w-7 h-7 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-opacity duration-state-change cursor-pointer"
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
    </section>
  );
}
