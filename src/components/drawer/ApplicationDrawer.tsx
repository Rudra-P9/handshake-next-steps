import React, { useEffect, useRef, useState } from 'react';
import { Check, ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Application, ApplicationStatus, TaskType } from '../../domain/models';
import { PrioritizedTask } from '../../domain/prioritization';
import { formatShortDate } from '../../domain/dateUtils';
import { StatusBadge } from '../tracker/StatusBadge';
import { ReminderForm } from './ReminderForm';

interface ApplicationDrawerProps {
  application: Application | null;
  activeTasks: PrioritizedTask[];
  onClose: () => void;
  onCompleteTask: (task: PrioritizedTask) => void;
  onAddReminder: (appId: string, data: { title: string; type: TaskType; dueDate: string }) => void;
  onUpdateReminder: (
    appId: string,
    taskId: string,
    data: { title: string; type: TaskType; dueDate: string }
  ) => void;
  onDeleteReminder: (appId: string, taskId: string) => void;
  onUpdateStudentStatus: (appId: string, status: ApplicationStatus | null) => void;
  onUpdateNotes: (appId: string, notes: string) => { persisted: boolean; message: string };
  onViewJobPosting: (app: Application) => void;
  hasNestedModalOpen?: boolean;
}

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Saved',
  'Applied',
  'Interviewing',
  'Hired',
  'Declined',
];

export const ApplicationDrawer: React.FC<ApplicationDrawerProps> = ({
  application,
  activeTasks,
  onClose,
  onCompleteTask,
  onAddReminder,
  onUpdateReminder,
  onDeleteReminder,
  onUpdateStudentStatus,
  onUpdateNotes,
  onViewJobPosting,
  hasNestedModalOpen = false,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [notesFeedback, setNotesFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (application) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setNotesDraft(application.notes);
      setNotesFeedback(null);
      setShowAddForm(false);
      setEditingTaskId(null);
      setConfirmDeleteId(null);
      closeBtnRef.current?.focus();
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [application?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!application || hasNestedModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [application, hasNestedModalOpen, onClose]);

  if (!application) return null;

  const handleSaveNotes = () => {
    const res = onUpdateNotes(application.id, notesDraft);
    setNotesFeedback(res.message);
    setTimeout(() => setNotesFeedback(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/30" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-drawer-title"
        className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#E5E5E5] bg-white"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E5E5] px-5 py-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded text-sm font-bold text-white"
              style={{ backgroundColor: application.companyColor }}
              aria-hidden="true"
            >
              {application.companyInitials}
            </span>
            <div>
              <h2 id="app-drawer-title" className="text-base font-semibold text-[#171717]">
                {application.role}
              </h2>
              <p className="text-xs text-[#666666]">
                {application.company} • {application.location}
              </p>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close application details"
            className="rounded p-1 text-[#666666] hover:bg-[#F4F4F4] hover:text-[#171717]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Status & Dates */}
          <section aria-label="Application status">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#666666]">
                  Employer-reported status (simulated)
                </p>
                <div className="mt-1">
                  <StatusBadge status={application.employerStatus} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => onViewJobPosting(application)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:bg-[#F4F4F4]"
              >
                <span>View job posting</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-md border border-[#E5E5E5] bg-[#F4F4F4]/50 p-3">
              <label
                htmlFor="student-status-select"
                className="block text-xs font-semibold text-[#171717]"
              >
                Your personal status
              </label>
              <select
                id="student-status-select"
                value={application.studentStatus ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdateStudentStatus(
                    application.id,
                    val === '' ? null : (val as ApplicationStatus)
                  );
                }}
                className="mt-1.5 h-8 w-full rounded border border-[#E5E5E5] bg-white px-2.5 text-xs text-[#171717]"
              >
                <option value="">
                  Use employer-reported status ({application.employerStatus})
                </option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s} (personal override)
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-[#666666]">
                Personal status updates are for your own tracking and do not alter official employer
                records.
              </p>
            </div>

            <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#666666]">
              <span>Added: {formatShortDate(application.addedToTrackerAt)}</span>
              {application.appliedAt && (
                <span>Applied: {formatShortDate(application.appliedAt)}</span>
              )}
              <span>Updated: {formatShortDate(application.updatedAt)}</span>
            </div>
          </section>

          {/* Next Steps & Reminders */}
          <section
            aria-labelledby="drawer-reminders-heading"
            className="border-t border-[#E5E5E5] pt-5"
          >
            <div className="flex items-center justify-between">
              <h3 id="drawer-reminders-heading" className="text-sm font-semibold text-[#171717]">
                Next steps & reminders
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm((prev) => !prev);
                  setEditingTaskId(null);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-[#E5E5E5] bg-white px-2.5 py-1 text-xs font-medium text-[#171717] hover:bg-[#F4F4F4]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add reminder
              </button>
            </div>

            {showAddForm && (
              <div className="mt-3">
                <ReminderForm
                  submitLabel="Save reminder"
                  onSubmit={(data) => {
                    onAddReminder(application.id, data);
                    setShowAddForm(false);
                  }}
                  onCancel={() => setShowAddForm(false)}
                />
              </div>
            )}

            {activeTasks.length === 0 && !showAddForm ? (
              <p className="mt-2.5 text-xs text-[#666666]">
                No active tasks or reminders for this application.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {activeTasks.map((task) => {
                  if (editingTaskId === task.id) {
                    return (
                      <li key={task.id}>
                        <ReminderForm
                          initialTitle={task.title}
                          initialType={task.type}
                          initialDueDate={task.dueDate}
                          submitLabel="Update reminder"
                          onSubmit={(data) => {
                            onUpdateReminder(application.id, task.id, data);
                            setEditingTaskId(null);
                          }}
                          onCancel={() => setEditingTaskId(null)}
                        />
                      </li>
                    );
                  }

                  return (
                    <li
                      key={task.id}
                      className="rounded-md border border-[#E5E5E5] bg-white p-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-[#171717]">{task.title}</p>
                          <p className="mt-0.5 text-[#666666]">
                            {task.reason} • Due {formatShortDate(task.dueDate)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onCompleteTask(task)}
                            className="inline-flex items-center gap-1 rounded bg-[#092326] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#092326]/90"
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Complete
                          </button>
                          {!task.isSuggested && (
                            <>
                              <button
                                type="button"
                                onClick={() => setEditingTaskId(task.id)}
                                aria-label={`Edit ${task.title}`}
                                className="rounded p-1 text-[#666666] hover:bg-[#F4F4F4] hover:text-[#171717]"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              {confirmDeleteId === task.id ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteReminder(application.id, task.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="rounded bg-[#991B1B] px-2 py-1 text-[11px] font-medium text-white"
                                >
                                  Confirm delete
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(task.id)}
                                  aria-label={`Delete ${task.title}`}
                                  className="rounded p-1 text-[#666666] hover:bg-[#F4F4F4] hover:text-[#991B1B]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Private Notes */}
          <section
            aria-labelledby="drawer-notes-heading"
            className="border-t border-[#E5E5E5] pt-5"
          >
            <div className="flex items-center justify-between">
              <label
                htmlFor="private-notes"
                id="drawer-notes-heading"
                className="text-sm font-semibold text-[#171717]"
              >
                Private notes
              </label>
              <span className="text-[11px] text-[#666666]">Not shared with recruiters</span>
            </div>
            <textarea
              id="private-notes"
              rows={3}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Add interview prep notes, recruiter contacts, or questions..."
              className="mt-2 w-full rounded-md border border-[#E5E5E5] p-2.5 text-sm text-[#171717] placeholder:text-[#666666]"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-[#092326]" role="status" aria-live="polite">
                {notesFeedback ?? ''}
              </span>
              <button
                type="button"
                onClick={handleSaveNotes}
                className="rounded-md border border-[#E5E5E5] bg-white px-3 py-1 text-xs font-medium text-[#171717] hover:bg-[#F4F4F4]"
              >
                Save notes
              </button>
            </div>
          </section>

          {/* Activity Timeline */}
          <section
            aria-labelledby="drawer-timeline-heading"
            className="border-t border-[#E5E5E5] pt-5"
          >
            <h3 id="drawer-timeline-heading" className="text-sm font-semibold text-[#171717]">
              Activity timeline
            </h3>
            {application.timeline.length === 0 ? (
              <p className="mt-2 text-xs text-[#666666]">No recorded activity yet.</p>
            ) : (
              <ol className="relative mt-3 ml-2 space-y-4 border-l border-[#E5E5E5] pl-4">
                {application.timeline.map((evt) => (
                  <li key={evt.id} className="relative text-xs">
                    <span
                      className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white ${
                        evt.source === 'student' ? 'bg-[#092326]' : 'bg-[#9CA3AF]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-[#171717]">{evt.summary}</p>
                        <span className="text-[11px] text-[#666666]">
                          {evt.source === 'student'
                            ? 'Recorded by you'
                            : 'Employer update (simulated)'}
                        </span>
                      </div>
                      <span className="shrink-0 text-[#666666]">
                        {formatShortDate(evt.timestamp)}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
