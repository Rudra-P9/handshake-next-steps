import React, { useEffect, useRef } from 'react';
import {
  Briefcase,
  Calendar,
  Building2,
  MessageSquare,
  Compass,
  GraduationCap,
  Sparkles,
  Users,
  Rss,
  Layers,
  Award,
  ChevronDown,
  X,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const GROUP_1 = [
  { label: 'Home', icon: Compass, active: false },
  { label: 'Jobs', icon: Briefcase, active: true },
  { label: 'Career center', icon: GraduationCap, active: false },
  { label: 'Jobs toolkit', icon: Sparkles, active: false, badge: 'Beta' },
];

const GROUP_2 = [
  { label: 'Inbox', icon: MessageSquare },
  { label: 'Events', icon: Calendar },
  { label: 'People', icon: Users },
  { label: 'Employers', icon: Building2 },
  { label: 'Feed', icon: Rss },
];

const GROUP_3 = [
  { label: 'AI Skills Studio', icon: Layers },
  { label: 'Showcase', icon: Award },
];

const AI_WORK_ITEMS = ['Projects', 'Payments', 'Referrals'];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-40 flex h-dvh w-[196px] shrink-0 flex-col border-r border-[#E5E5E5] bg-white transition-transform duration-150 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-12 items-center justify-between px-4">
          <div
            className="flex h-7 w-7 items-center justify-center rounded bg-[#D4F65A] text-sm font-black text-[#092326]"
            aria-label="Handshake"
          >
            H
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#666666] hover:bg-[#F4F4F4] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-2 text-[13px]">
          <div className="space-y-0.5">
            {GROUP_1.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.active ? '#tracker' : undefined}
                  aria-current={item.active ? 'page' : undefined}
                  title={item.active ? 'Jobs Tracker' : `${item.label} (contextual navigation)`}
                  onClick={(e) => {
                    if (!item.active) e.preventDefault();
                  }}
                  className={`flex items-center justify-between rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                    item.active
                      ? 'bg-[#EAEAEA] text-[#171717]'
                      : 'text-[#171717] hover:bg-[#F4F4F4]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[#171717]" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="rounded bg-[#F4F4F4] px-1.5 py-0.5 text-[10px] font-medium text-[#666666]">
                      {item.badge}
                    </span>
                  )}
                </a>
              );
            })}
          </div>

          <div className="my-2.5 border-t border-[#E5E5E5]" />

          <div className="space-y-0.5">
            {GROUP_2.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={undefined}
                  title={`${item.label} (contextual navigation)`}
                  onClick={(e) => e.preventDefault()}
                  className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 font-medium text-[#171717] hover:bg-[#F4F4F4]"
                >
                  <Icon className="h-4 w-4 text-[#171717]" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>

          <div className="my-2.5 border-t border-[#E5E5E5]" />

          <div className="space-y-0.5">
            {GROUP_3.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={undefined}
                  title={`${item.label} (contextual navigation)`}
                  onClick={(e) => e.preventDefault()}
                  className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 font-medium text-[#171717] hover:bg-[#F4F4F4]"
                >
                  <Icon className="h-4 w-4 text-[#171717]" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>

          <div className="my-2.5 border-t border-[#E5E5E5]" />

          <div>
            <div className="flex items-center gap-2 px-2.5 py-1.5 font-medium text-[#171717]">
              <ChevronDown className="h-3.5 w-3.5 text-[#666666]" aria-hidden="true" />
              <span>AI work</span>
            </div>
            <div className="ml-6 space-y-0.5">
              {AI_WORK_ITEMS.map((label) => (
                <a
                  key={label}
                  href={undefined}
                  title={`${label} (contextual navigation)`}
                  onClick={(e) => e.preventDefault()}
                  className="block rounded-md px-2.5 py-1 text-[#171717] hover:bg-[#F4F4F4]"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
};
