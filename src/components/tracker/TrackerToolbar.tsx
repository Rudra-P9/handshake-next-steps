import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';

interface TrackerToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
}

export const TrackerToolbar: React.FC<TrackerToolbarProps> = ({
  search,
  onSearchChange,
  activeFilterCount,
  onOpenFilters,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-start gap-3">
      <div className="relative w-full sm:w-80">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by company or role"
          aria-label="Search applications by company or role"
          className="h-9 w-full rounded-md border border-[#E5E5E5] bg-white pl-9 pr-8 text-sm text-[#171717] placeholder:text-[#666666] focus:border-[#092326]"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#666666] hover:bg-[#F4F4F4] hover:text-[#171717]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenFilters}
        className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-[#E5E5E5] bg-white px-3.5 text-sm font-medium text-[#171717] hover:bg-[#F4F4F4]"
      >
        <SlidersHorizontal className="h-4 w-4 text-[#666666]" aria-hidden="true" />
        <span>Filters</span>
        {activeFilterCount > 0 && (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#092326] px-1.5 text-xs font-semibold text-white">
            {activeFilterCount}
          </span>
        )}
      </button>
    </div>
  );
};
