import React from 'react';
import { Menu } from 'lucide-react';

interface TopHeaderProps {
  onOpenMenu: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenMenu }) => {
  return (
    <header className="flex h-12 items-center justify-between border-b border-[#E5E5E5] bg-white px-4 lg:px-8">
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded p-1.5 text-[#171717] hover:bg-[#F4F4F4] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="text-sm font-semibold text-[#171717]">Jobs</span>
        <nav aria-label="Jobs sections" className="flex items-center gap-5">
          <span
            className="cursor-default py-3 text-sm font-medium text-[#666666]"
            title="Contextual navigation (outside prototype scope)"
          >
            Search
          </span>
          <span
            aria-current="page"
            className="border-b-2 border-[#171717] py-3 text-sm font-semibold text-[#171717]"
          >
            Saved
          </span>
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <span className="rounded border border-[#E5E5E5] bg-[#F4F4F4] px-2 py-0.5 text-[11px] font-medium text-[#171717]">
          Prototype with made-up data
        </span>
      </div>
    </header>
  );
};
