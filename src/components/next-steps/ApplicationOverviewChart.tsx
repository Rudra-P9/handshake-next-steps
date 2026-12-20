import React, { useMemo, useState } from 'react';
import { Application, ApplicationStatus } from '../../domain/models';
import { getStatusCounts, StatusTab } from '../../domain/filters';

interface ApplicationOverviewChartProps {
  applications: Application[];
  activeStatusTab: StatusTab;
  onSelectStatus: (tab: StatusTab) => void;
}

const STATUS_META: {
  status: ApplicationStatus;
  color: string;
  dotClass: string;
}[] = [
  { status: 'Saved', color: '#E5E5E5', dotClass: 'bg-[#E5E5E5] border border-[#CCCCCC]' },
  { status: 'Applied', color: '#F9EF8C', dotClass: 'bg-[#F9EF8C] border border-[#E6DC70]' },
  { status: 'Interviewing', color: '#D4F65A', dotClass: 'bg-[#D4F65A] border border-[#BFE340]' },
  { status: 'Hired', color: '#092326', dotClass: 'bg-[#092326]' },
  { status: 'Declined', color: '#9CA3AF', dotClass: 'bg-[#9CA3AF]' },
];

export const ApplicationOverviewChart: React.FC<ApplicationOverviewChartProps> = ({
  applications,
  activeStatusTab,
  onSelectStatus,
}) => {
  const [hoveredStatus, setHoveredStatus] = useState<ApplicationStatus | null>(null);
  const counts = useMemo(() => getStatusCounts(applications), [applications]);
  const total = applications.length;

  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    if (total === 0) return [];
    let accumulatedLength = 0;
    return STATUS_META.map((meta) => {
      const count = counts[meta.status];
      const pct = Math.round((count / total) * 100);
      const length = (count / total) * circumference;
      const offset = -accumulatedLength;
      accumulatedLength += length;
      return {
        ...meta,
        count,
        pct,
        length,
        offset,
      };
    }).filter((s) => s.count > 0);
  }, [counts, total, circumference]);

  const activeSegment = hoveredStatus
    ? segments.find((s) => s.status === hoveredStatus)
    : activeStatusTab !== 'All'
      ? segments.find((s) => s.status === activeStatusTab)
      : null;

  const handleToggle = (status: ApplicationStatus) => {
    onSelectStatus(activeStatusTab === status ? 'All' : status);
  };

  return (
    <section
      aria-labelledby="app-overview-heading"
      className="flex flex-col justify-between rounded-md border border-[#E5E5E5] bg-white p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="app-overview-heading" className="text-sm font-semibold text-[#171717]">
          Application Overview
        </h2>
        {activeSegment && (
          <span className="text-xs font-medium text-[#092326]" aria-live="polite">
            {activeSegment.status}: {activeSegment.count} ({activeSegment.pct}%)
          </span>
        )}
      </div>

      <div className="mt-2 flex flex-1 items-center gap-5">
        <div className="relative h-[148px] w-[148px] shrink-0">
          <svg
            viewBox="0 0 110 110"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`Application status breakdown for ${total} applications`}
          >
            {total === 0 ? (
              <circle cx="55" cy="55" r={radius} fill="none" stroke="#F4F4F4" strokeWidth="14" />
            ) : (
              segments.map((seg) => {
                const isSelected = activeStatusTab === seg.status;
                const isDimmed = activeStatusTab !== 'All' && !isSelected;
                return (
                  <circle
                    key={seg.status}
                    cx="55"
                    cy="55"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isSelected ? 16 : 14}
                    strokeDasharray={`${seg.length} ${circumference - seg.length}`}
                    strokeDashoffset={seg.offset}
                    opacity={isDimmed ? 0.45 : 1}
                    className="cursor-pointer transition-opacity"
                    onClick={() => handleToggle(seg.status)}
                    onMouseEnter={() => setHoveredStatus(seg.status)}
                    onMouseLeave={() => setHoveredStatus(null)}
                  >
                    <title>{`${seg.status}: ${seg.count} (${seg.pct}%)`}</title>
                  </circle>
                );
              })
            )}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold text-[#171717]">{total}</span>
            <span className="text-[10px] text-[#666666]">Total</span>
          </div>
        </div>

        <ul className="min-w-0 flex-1 space-y-1">
          {STATUS_META.map((meta) => {
            const count = counts[meta.status];
            const pct = total === 0 ? 0 : Math.round((count / total) * 100);
            const isSelected = activeStatusTab === meta.status;
            return (
              <li key={meta.status}>
                <button
                  type="button"
                  onClick={() => handleToggle(meta.status)}
                  onMouseEnter={() => setHoveredStatus(meta.status)}
                  onMouseLeave={() => setHoveredStatus(null)}
                  aria-pressed={isSelected}
                  className={`flex w-full items-center justify-between rounded px-2 py-0.5 text-xs transition-colors ${
                    isSelected
                      ? 'bg-[#F4F4F4] font-semibold text-[#171717]'
                      : 'text-[#666666] hover:bg-[#F4F4F4]/60 hover:text-[#171717]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`}
                      aria-hidden="true"
                    />
                    <span>{meta.status}</span>
                  </span>
                  <span className="tabular-nums">
                    {count} ({pct}%)
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
