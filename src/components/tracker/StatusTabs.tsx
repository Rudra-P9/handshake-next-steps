import React from 'react';
import { StatusTab } from '../../domain/filters';

interface StatusTabsProps {
  activeTab: StatusTab;
  onChange: (tab: StatusTab) => void;
}

const TABS: StatusTab[] = ['All', 'Saved', 'Applied', 'Interviewing', 'Hired', 'Declined'];

export const StatusTabs: React.FC<StatusTabsProps> = ({ activeTab, onChange }) => {
  return (
    <div
      role="tablist"
      aria-label="Filter applications by status"
      className="flex items-center gap-6 overflow-x-auto border-b border-[#E5E5E5]"
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab)}
            className={`whitespace-nowrap border-b-2 pb-2.5 pt-1 text-sm ${
              isActive
                ? 'border-[#171717] font-semibold text-[#171717]'
                : 'border-transparent font-normal text-[#666666] hover:text-[#171717]'
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
};
