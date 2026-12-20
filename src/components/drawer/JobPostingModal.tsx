import React, { useEffect, useRef } from 'react';
import { X, MapPin, Briefcase, DollarSign } from 'lucide-react';
import { Application } from '../../domain/models';

interface JobPostingModalProps {
  application: Application | null;
  onClose: () => void;
}

export const JobPostingModal: React.FC<JobPostingModalProps> = ({ application, onClose }) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!application) return;
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [application, onClose]);

  if (!application) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-posting-title"
        className="relative z-10 w-full max-w-lg rounded-md border border-[#E5E5E5] bg-white p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#666666]">{application.company}</p>
            <h2 id="job-posting-title" className="mt-0.5 text-lg font-semibold text-[#171717]">
              {application.role}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close job posting"
            className="rounded p-1 text-[#666666] hover:bg-[#F4F4F4] hover:text-[#171717]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#666666]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {application.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            {application.jobPosting.workType}
          </span>
          {application.jobPosting.compensation && (
            <span className="inline-flex items-center gap-1">
              <DollarSign className="h-3.5 w-3.5" aria-hidden="true" />
              {application.jobPosting.compensation}
            </span>
          )}
        </div>

        <div className="mt-4 border-t border-[#E5E5E5] pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#666666]">
            Fictional Job Description
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#171717]">
            {application.jobPosting.description}
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-[#092326] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#092326]/90"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
