import React from 'react';
import { ApplicationStatus } from '../../domain/models';

interface StatusBadgeProps {
  status: ApplicationStatus;
  isStudentOverride?: boolean;
}

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  Saved: 'bg-[#F4F4F4] text-[#171717] border-[#E5E5E5]',
  Applied: 'bg-[#F9EF8C] text-[#171717] border-[#E6DC70]',
  Interviewing: 'bg-[#D4F65A] text-[#092326] border-[#BFE340]',
  Hired: 'bg-[#092326] text-white border-[#092326]',
  Declined: 'bg-white text-[#666666] border-[#E5E5E5]',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, isStudentOverride }) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium border ${STATUS_STYLES[status]}`}
      title={
        isStudentOverride
          ? 'Student-recorded status (does not alter employer records)'
          : 'Simulated employer-reported status'
      }
    >
      <span>{status}</span>
      {isStudentOverride && (
        <span className="text-[10px] opacity-80" aria-label="Student-recorded">
          (You)
        </span>
      )}
    </span>
  );
};
