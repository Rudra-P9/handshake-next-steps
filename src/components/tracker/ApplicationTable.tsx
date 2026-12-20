import React from 'react';
import { ArrowUpDown } from 'lucide-react';
import { Application, getEffectiveDisplayStatus } from '../../domain/models';
import { SortDirection, SortField } from '../../domain/filters';
import { PrioritizedTask } from '../../domain/prioritization';
import { formatMonthDay, formatSlashDate } from '../../domain/dateUtils';
import { StatusBadge } from './StatusBadge';

interface ApplicationTableProps {
  applications: Application[];
  topTaskByAppId: Map<string, PrioritizedTask>;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
  selectedId: string | null;
  onSelectApplication: (app: Application) => void;
  onClearFilters: () => void;
}

export const ApplicationTable: React.FC<ApplicationTableProps> = ({
  applications,
  topTaskByAppId,
  sortField,
  onSort,
  selectedId,
  onSelectApplication,
  onClearFilters,
}) => {
  const renderSortButton = (label: string, field: SortField) => (
    <button
      type="button"
      onClick={() => onSort(field)}
      className="inline-flex items-center gap-1 text-left text-xs font-medium text-[#666666] hover:text-[#171717]"
    >
      <span>{label}</span>
      <ArrowUpDown
        className={`h-3 w-3 ${sortField === field ? 'text-[#171717]' : 'text-[#666666]/60'}`}
        aria-hidden="true"
      />
    </button>
  );

  if (applications.length === 0) {
    return (
      <div className="rounded-md border border-[#E5E5E5] bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-[#171717]">No matching applications found</p>
        <p className="mt-1 text-sm text-[#666666]">
          Try adjusting your search or clearing your active filters.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 rounded-md border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-sm font-medium text-[#171717] hover:bg-[#F4F4F4]"
        >
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Mobile compact cards */}
      <ul className="space-y-2.5 md:hidden" aria-label="Applications list">
        {applications.map((app) => {
          const effectiveStatus = getEffectiveDisplayStatus(app);
          const topTask = topTaskByAppId.get(app.id);
          return (
            <li key={app.id}>
              <button
                type="button"
                onClick={() => onSelectApplication(app)}
                className="w-full rounded-md border border-[#E5E5E5] bg-white p-3.5 text-left transition-colors hover:bg-[#F4F4F4]/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-xs font-bold text-white"
                      style={{ backgroundColor: app.companyColor }}
                      aria-hidden="true"
                    >
                      {app.companyInitials}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#171717]">{app.company}</p>
                      <p className="text-xs text-[#666666]">{app.location}</p>
                    </div>
                  </div>
                  <StatusBadge
                    status={effectiveStatus}
                    isStudentOverride={app.studentStatus !== null}
                  />
                </div>
                <p className="mt-2 text-sm text-[#171717]">{app.role}</p>
                <div className="mt-2 flex items-center justify-between text-xs text-[#666666]">
                  <span>Updated {formatSlashDate(app.updatedAt)}</span>
                  {topTask ? (
                    <span
                      className={
                        topTask.isOverdue
                          ? 'font-medium text-[#991B1B]'
                          : 'font-medium text-[#171717]'
                      }
                    >
                      {topTask.title}
                    </span>
                  ) : (
                    <span>
                      {effectiveStatus === 'Applied' || effectiveStatus === 'Interviewing'
                        ? 'Waiting on employer'
                        : '—'}
                    </span>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-md border border-[#E5E5E5] bg-white md:block">
        <table className="w-full min-w-[860px] table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E5E5E5] bg-[#F4F4F4]">
              <th scope="col" className="w-[18%] px-4 py-2.5 text-xs font-medium text-[#666666]">
                {renderSortButton('Company', 'company')}
              </th>
              <th scope="col" className="w-[27%] px-4 py-2.5 text-xs font-medium text-[#666666]">
                {renderSortButton('Role', 'role')}
              </th>
              <th scope="col" className="w-[11%] px-4 py-2.5 text-xs font-medium text-[#666666]">
                {renderSortButton('Date updated', 'updatedAt')}
              </th>
              <th scope="col" className="w-[15%] px-4 py-2.5 text-xs font-medium text-[#666666]">
                Location
              </th>
              <th scope="col" className="w-[11%] px-4 py-2.5 text-xs font-medium text-[#666666]">
                {renderSortButton('Status', 'status')}
              </th>
              <th scope="col" className="w-[18%] px-4 py-2.5 text-xs font-medium text-[#666666]">
                Next step
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5]">
            {applications.map((app) => {
              const effectiveStatus = getEffectiveDisplayStatus(app);
              const topTask = topTaskByAppId.get(app.id);
              const isSelected = selectedId === app.id;

              return (
                <tr
                  key={app.id}
                  onClick={() => onSelectApplication(app)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectApplication(app);
                    }
                  }}
                  aria-selected={isSelected}
                  className={`cursor-pointer text-[13px] transition-colors hover:bg-[#F4F4F4]/60 ${
                    isSelected ? 'bg-[#F4F4F4]' : 'bg-white'
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[11px] font-bold text-white"
                        style={{ backgroundColor: app.companyColor }}
                        aria-hidden="true"
                      >
                        {app.companyInitials}
                      </span>
                      <span className="font-medium text-[#171717]">{app.company}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#171717]">{app.role}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-[#666666]">
                    {formatSlashDate(app.updatedAt)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[#666666]">{app.location}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <StatusBadge
                      status={effectiveStatus}
                      isStudentOverride={app.studentStatus !== null}
                    />
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {topTask ? (
                      <span
                        className={`font-medium ${
                          topTask.isOverdue ? 'text-[#991B1B]' : 'text-[#171717]'
                        }`}
                      >
                        {topTask.title}{' '}
                        <span className="font-normal text-[#666666]">
                          ({topTask.isSuggested ? 'Suggested' : formatMonthDay(topTask.dueDate)})
                        </span>
                      </span>
                    ) : (
                      <span className="text-[#666666]">
                        {effectiveStatus === 'Applied' || effectiveStatus === 'Interviewing'
                          ? 'Waiting on employer'
                          : '—'}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
};
