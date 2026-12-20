import React, { useState } from 'react';
import { TaskType } from '../../domain/models';
import { toISODate } from '../../domain/dateUtils';

interface ReminderFormProps {
  initialTitle?: string;
  initialType?: TaskType;
  initialDueDate?: string;
  submitLabel: string;
  onSubmit: (data: { title: string; type: TaskType; dueDate: string }) => void;
  onCancel: () => void;
}

export const ReminderForm: React.FC<ReminderFormProps> = ({
  initialTitle = '',
  initialType = 'student_follow_up',
  initialDueDate = toISODate(new Date()),
  submitLabel,
  onSubmit,
  onCancel,
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [type, setType] = useState<TaskType>(initialType);
  const [dueDate, setDueDate] = useState(initialDueDate);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a reminder title.');
      return;
    }
    if (!dueDate) {
      setError('Please select a due date.');
      return;
    }
    setError(null);
    onSubmit({ title: title.trim(), type, dueDate });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-md border border-[#E5E5E5] bg-[#F4F4F4]/60 p-3"
    >
      <div>
        <label htmlFor="reminder-title" className="block text-xs font-medium text-[#171717]">
          Reminder title
        </label>
        <input
          id="reminder-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Follow up with recruiter"
          className="mt-1 h-8 w-full rounded border border-[#E5E5E5] bg-white px-2.5 text-sm text-[#171717]"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="reminder-type" className="block text-xs font-medium text-[#171717]">
            Type
          </label>
          <select
            id="reminder-type"
            value={type}
            onChange={(e) => setType(e.target.value as TaskType)}
            className="mt-1 h-8 w-full rounded border border-[#E5E5E5] bg-white px-2 text-xs text-[#171717]"
          >
            <option value="student_follow_up">Follow-up</option>
            <option value="assessment_deadline">Assessment</option>
            <option value="upcoming_interview">Interview prep</option>
            <option value="application_deadline">Application deadline</option>
          </select>
        </div>
        <div>
          <label htmlFor="reminder-date" className="block text-xs font-medium text-[#171717]">
            Due date
          </label>
          <input
            id="reminder-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="mt-1 h-8 w-full rounded border border-[#E5E5E5] bg-white px-2 text-xs text-[#171717]"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#991B1B]">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-[#E5E5E5] bg-white px-3 py-1 text-xs font-medium text-[#171717] hover:bg-[#F4F4F4]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded bg-[#092326] px-3 py-1 text-xs font-medium text-white hover:bg-[#092326]/90"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
};
