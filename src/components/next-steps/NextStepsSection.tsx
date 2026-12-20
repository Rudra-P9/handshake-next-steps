import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCode,
  Mail,
  RotateCcw,
  Video,
  X,
} from 'lucide-react';
import { PrioritizedTask } from '../../domain/prioritization';
import { TaskType } from '../../domain/models';
import { formatMonthDay } from '../../domain/dateUtils';
import { UndoEntry } from '../../hooks/useTrackerState';

interface NextStepsSectionProps {
  tasks: PrioritizedTask[];
  undoEntry: UndoEntry | null;
  onSelectApplication: (applicationId: string) => void;
  onUndo: () => void;
  onDismissUndo: () => void;
}

const TASK_ICONS: Record<TaskType, React.FC<{ className?: string }>> = {
  assessment_deadline: FileCode,
  upcoming_interview: Video,
  application_deadline: Clock,
  student_follow_up: Bell,
  suggested_follow_up: Mail,
};

function getUrgencyLabel(task: PrioritizedTask): string {
  if (task.isSuggested) return 'Suggested';
  if (task.daysUntilDue < 0) return 'Overdue';
  if (task.daysUntilDue === 0) return 'Due today';
  if (task.daysUntilDue === 1) return 'Due tomorrow';
  return formatMonthDay(task.dueDate);
}

export const NextStepsSection: React.FC<NextStepsSectionProps> = ({
  tasks,
  undoEntry,
  onSelectApplication,
  onUndo,
  onDismissUndo,
}) => {
  const [expanded, setExpanded] = useState(false);
  const visibleTasks = expanded ? tasks : tasks.slice(0, 3);
  const remainingCount = Math.max(0, tasks.length - 3);

  return (
    <section
      aria-labelledby="next-steps-heading"
      className="rounded-md border border-[#E5E5E5] bg-white p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="next-steps-heading" className="text-sm font-semibold text-[#171717]">
            Next Steps
          </h2>
          {tasks.length > 0 && (
            <span className="rounded bg-[#F4F4F4] px-1.5 py-0.5 text-xs font-medium text-[#666666]">
              {tasks.length}
            </span>
          )}
        </div>
        {remainingCount > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs font-medium text-[#092326] underline-offset-2 hover:underline"
          >
            {expanded ? 'Show top 3' : `View all (${tasks.length})`}
          </button>
        )}
      </div>

      {undoEntry && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 flex items-center justify-between gap-3 rounded-md border border-[#E5E5E5] bg-[#F4F4F4] px-3 py-2 text-xs text-[#171717]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#092326]" aria-hidden="true" />
            <span>
              Completed <strong>{undoEntry.taskTitle}</strong>
            </span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onUndo}
              className="inline-flex items-center gap-1 rounded border border-[#E5E5E5] bg-white px-2 py-1 font-medium text-[#092326] hover:bg-[#EAEAEA]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Undo
            </button>
            <button
              type="button"
              onClick={onDismissUndo}
              aria-label="Dismiss completion notice"
              className="rounded p-0.5 text-[#666666] hover:text-[#171717]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {tasks.length === 0 ? (
        <p className="mt-2.5 text-sm text-[#666666]">
          All caught up. No urgent deadlines or follow-ups right now.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-[#E5E5E5] rounded-md border border-[#E5E5E5]">
          {visibleTasks.map((task) => {
            const Icon = TASK_ICONS[task.type];
            const urgencyLabel = getUrgencyLabel(task);
            return (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => onSelectApplication(task.applicationId)}
                  className="flex w-full items-center justify-between gap-4 px-3.5 py-2.5 text-left transition-colors hover:bg-[#F4F4F4]/70"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#092326]" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-[#171717]">{task.title}</span>
                        <span className="text-xs text-[#666666]">• {task.company}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#666666]">{task.reason}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-medium ${
                        task.isOverdue
                          ? 'bg-[#FEE2E2] text-[#991B1B]'
                          : task.isSuggested
                            ? 'bg-[#F4F4F4] text-[#666666]'
                            : 'bg-[#F9EF8C] text-[#171717]'
                      }`}
                    >
                      {urgencyLabel}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#666666]" aria-hidden="true" />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
