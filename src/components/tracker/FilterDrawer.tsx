import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { InterviewPriority, NextStepFilter } from '../../domain/filters';

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  interviewPriorities: InterviewPriority[];
  addedAfter: string;
  addedBefore: string;
  nextStepFilter: NextStepFilter;
  onToggleInterviewPriority: (priority: InterviewPriority) => void;
  onChangeAddedAfter: (value: string) => void;
  onChangeAddedBefore: (value: string) => void;
  onChangeNextStepFilter: (value: NextStepFilter) => void;
  onResetFilters: () => void;
}

export const FilterDrawer: React.FC<FilterDrawerProps> = ({
  isOpen,
  onClose,
  interviewPriorities,
  addedAfter,
  addedBefore,
  nextStepFilter,
  onToggleInterviewPriority,
  onChangeAddedAfter,
  onChangeAddedBefore,
  onChangeNextStepFilter,
  onResetFilters,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/30" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-drawer-title"
        className="relative z-10 flex h-full w-full max-w-[380px] flex-col border-l border-[#E5E5E5] bg-white"
      >
        <div className="flex items-center gap-3 border-b border-[#E5E5E5] px-5 py-4">
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="rounded p-1 text-[#171717] hover:bg-[#F4F4F4]"
          >
            <X className="h-4 w-4" />
          </button>
          <h2 id="filter-drawer-title" className="text-base font-semibold text-[#171717]">
            Filters
          </h2>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <fieldset>
            <legend className="text-sm font-semibold text-[#171717]">Status</legend>
            <div className="mt-3 space-y-2.5">
              {(
                [
                  { value: 'Primary', label: 'Primary (for on-campus interviews)' },
                  { value: 'Alternate', label: 'Alternate (for on-campus interviews)' },
                ] as const
              ).map((opt) => (
                <label key={opt.value} className="flex items-center gap-2.5 text-sm text-[#171717]">
                  <input
                    type="checkbox"
                    checked={interviewPriorities.includes(opt.value)}
                    onChange={() => onToggleInterviewPriority(opt.value)}
                    className="h-4 w-4 rounded border-[#E5E5E5] accent-[#092326]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="border-t border-[#E5E5E5] pt-5">
            <legend className="text-sm font-semibold text-[#171717]">Date added to tracker</legend>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="added-after" className="block text-xs text-[#666666]">
                  Added after
                </label>
                <input
                  id="added-after"
                  type="date"
                  value={addedAfter}
                  onChange={(e) => onChangeAddedAfter(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-[#E5E5E5] px-2.5 text-xs text-[#171717]"
                />
              </div>
              <div>
                <label htmlFor="added-before" className="block text-xs text-[#666666]">
                  Added before
                </label>
                <input
                  id="added-before"
                  type="date"
                  value={addedBefore}
                  onChange={(e) => onChangeAddedBefore(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-[#E5E5E5] px-2.5 text-xs text-[#171717]"
                />
              </div>
            </div>
          </fieldset>

          <fieldset className="border-t border-[#E5E5E5] pt-5">
            <legend className="text-sm font-semibold text-[#171717]">Next Steps</legend>
            <div className="mt-3 space-y-2">
              {(
                [
                  { value: 'all', label: 'All applications' },
                  { value: 'actionable', label: 'Has active next step' },
                  { value: 'overdue', label: 'Has overdue deadline' },
                  { value: 'none', label: 'No active next step' },
                ] as const
              ).map((opt) => (
                <label key={opt.value} className="flex items-center gap-2.5 text-sm text-[#171717]">
                  <input
                    type="radio"
                    name="nextStepFilter"
                    value={opt.value}
                    checked={nextStepFilter === opt.value}
                    onChange={() => onChangeNextStepFilter(opt.value)}
                    className="h-4 w-4 accent-[#092326]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E5E5E5] px-5 py-3.5">
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-md border border-[#E5E5E5] bg-white px-4 py-1.5 text-sm font-medium text-[#171717] hover:bg-[#F4F4F4]"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-[#171717] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#171717]/90"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};
