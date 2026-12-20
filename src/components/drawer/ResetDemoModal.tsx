import React, { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ResetDemoModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ResetDemoModal: React.FC<ResetDemoModalProps> = ({ isOpen, onConfirm, onCancel }) => {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    cancelBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40" onClick={onCancel} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-demo-title"
        aria-describedby="reset-demo-desc"
        className="relative z-10 w-full max-w-md rounded-md border border-[#E5E5E5] bg-white p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-[#991B1B]" aria-hidden="true" />
            <h2 id="reset-demo-title" className="text-base font-semibold text-[#171717]">
              Reset demo data?
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close reset dialog"
            className="rounded p-1 text-[#666666] hover:bg-[#F4F4F4] hover:text-[#171717]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p id="reset-demo-desc" className="mt-3 text-sm text-[#666666]">
          This will remove all locally recorded private notes, custom reminders, personal status
          changes, and completed tasks, and restore fresh fictional demo applications.
        </p>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="rounded-md border border-[#E5E5E5] bg-white px-4 py-1.5 text-sm font-medium text-[#171717] hover:bg-[#F4F4F4]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-md bg-[#991B1B] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#991B1B]/90"
          >
            Reset demo data
          </button>
        </div>
      </div>
    </div>
  );
};
