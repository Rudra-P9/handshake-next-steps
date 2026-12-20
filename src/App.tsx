import { useMemo, useState } from 'react';
import { RotateCcw, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { NextStepsSection } from './components/next-steps/NextStepsSection';
import { ApplicationOverviewChart } from './components/next-steps/ApplicationOverviewChart';
import { TrackerToolbar } from './components/tracker/TrackerToolbar';
import { StatusTabs } from './components/tracker/StatusTabs';
import { ApplicationTable } from './components/tracker/ApplicationTable';
import { FilterDrawer } from './components/tracker/FilterDrawer';
import { ApplicationDrawer } from './components/drawer/ApplicationDrawer';
import { JobPostingModal } from './components/drawer/JobPostingModal';
import { ResetDemoModal } from './components/drawer/ResetDemoModal';
import { useTrackerState } from './hooks/useTrackerState';
import { Application } from './domain/models';
import {
  filterAndSortApplications,
  InterviewPriority,
  NextStepFilter,
  SortDirection,
  SortField,
  StatusTab,
} from './domain/filters';

export function App() {
  const {
    applications,
    prioritizedTasks,
    topTaskByAppId,
    undoEntry,
    storageWarning,
    resetNotice,
    completeTask,
    undoLastCompletion,
    dismissUndo,
    addReminder,
    updateReminder,
    deleteReminder,
    updateStudentStatus,
    updateNotes,
    resetDemoData,
    dismissResetNotice,
  } = useTrackerState();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [jobPostingApp, setJobPostingApp] = useState<Application | null>(null);

  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<StatusTab>('All');
  const [interviewPriorities, setInterviewPriorities] = useState<InterviewPriority[]>([]);
  const [addedAfter, setAddedAfter] = useState('');
  const [addedBefore, setAddedBefore] = useState('');
  const [nextStepFilter, setNextStepFilter] = useState<NextStepFilter>('all');
  const [sortField, setSortField] = useState<SortField>('updatedAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const prioritizedAppIds = useMemo(() => {
    const actionableIds = new Set<string>();
    const overdueIds = new Set<string>();
    for (const t of prioritizedTasks) {
      actionableIds.add(t.applicationId);
      if (t.isOverdue) overdueIds.add(t.applicationId);
    }
    return { actionableIds, overdueIds };
  }, [prioritizedTasks]);

  const filteredApplications = useMemo(
    () =>
      filterAndSortApplications(
        applications,
        {
          search,
          statusTab,
          interviewPriorities,
          addedAfter,
          addedBefore,
          nextStepFilter,
          sortField,
          sortDirection,
        },
        prioritizedAppIds
      ),
    [
      applications,
      search,
      statusTab,
      interviewPriorities,
      addedAfter,
      addedBefore,
      nextStepFilter,
      sortField,
      sortDirection,
      prioritizedAppIds,
    ]
  );

  const selectedApplication = useMemo(
    () => applications.find((a) => a.id === selectedAppId) ?? null,
    [applications, selectedAppId]
  );

  const selectedAppTasks = useMemo(
    () => (selectedAppId ? prioritizedTasks.filter((t) => t.applicationId === selectedAppId) : []),
    [prioritizedTasks, selectedAppId]
  );

  const activeFilterCount =
    interviewPriorities.length +
    (addedAfter ? 1 : 0) +
    (addedBefore ? 1 : 0) +
    (nextStepFilter !== 'all' ? 1 : 0);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'updatedAt' ? 'desc' : 'asc');
    }
  };

  const handleTogglePriority = (priority: InterviewPriority) => {
    setInterviewPriorities((prev) =>
      prev.includes(priority) ? prev.filter((p) => p !== priority) : [...prev, priority]
    );
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatusTab('All');
    setInterviewPriorities([]);
    setAddedAfter('');
    setAddedBefore('');
    setNextStepFilter('all');
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-white text-[#171717]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopHeader onOpenMenu={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto px-4 py-6 lg:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-[28px] font-bold tracking-tight text-[#171717]">Tracker</h1>
              <p className="mt-0.5 text-xs text-[#666666]">{applications.length} total</p>
            </div>
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:bg-[#F4F4F4]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#666666]" aria-hidden="true" />
              <span>Reset demo data</span>
            </button>
          </div>

          {storageWarning && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-md border border-[#FEE2E2] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{storageWarning}</span>
            </div>
          )}

          {resetNotice && (
            <div
              role="status"
              aria-live="polite"
              className="mt-4 flex items-center justify-between gap-2 rounded-md border border-[#E5E5E5] bg-[#F4F4F4] px-3.5 py-2.5 text-xs text-[#171717]"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#092326]" aria-hidden="true" />
                <span>{resetNotice}</span>
              </span>
              <button
                type="button"
                onClick={dismissResetNotice}
                aria-label="Dismiss reset notice"
                className="rounded p-0.5 text-[#666666] hover:text-[#171717]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
              <NextStepsSection
                tasks={prioritizedTasks}
                undoEntry={undoEntry}
                onSelectApplication={(appId) => setSelectedAppId(appId)}
                onUndo={undoLastCompletion}
                onDismissUndo={dismissUndo}
              />
              <ApplicationOverviewChart
                applications={applications}
                activeStatusTab={statusTab}
                onSelectStatus={setStatusTab}
              />
            </div>

            <TrackerToolbar
              search={search}
              onSearchChange={setSearch}
              activeFilterCount={activeFilterCount}
              onOpenFilters={() => setFilterDrawerOpen(true)}
            />

            <StatusTabs activeTab={statusTab} onChange={setStatusTab} />

            <ApplicationTable
              applications={filteredApplications}
              topTaskByAppId={topTaskByAppId}
              sortField={sortField}
              sortDirection={sortDirection}
              onSort={handleSort}
              selectedId={selectedAppId}
              onSelectApplication={(app) => setSelectedAppId(app.id)}
              onClearFilters={handleClearFilters}
            />
          </div>
        </main>
      </div>

      <FilterDrawer
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        interviewPriorities={interviewPriorities}
        addedAfter={addedAfter}
        addedBefore={addedBefore}
        nextStepFilter={nextStepFilter}
        onToggleInterviewPriority={handleTogglePriority}
        onChangeAddedAfter={setAddedAfter}
        onChangeAddedBefore={setAddedBefore}
        onChangeNextStepFilter={setNextStepFilter}
        onResetFilters={() => {
          setInterviewPriorities([]);
          setAddedAfter('');
          setAddedBefore('');
          setNextStepFilter('all');
        }}
      />

      <ApplicationDrawer
        application={selectedApplication}
        activeTasks={selectedAppTasks}
        onClose={() => setSelectedAppId(null)}
        onCompleteTask={completeTask}
        onAddReminder={addReminder}
        onUpdateReminder={updateReminder}
        onDeleteReminder={deleteReminder}
        onUpdateStudentStatus={updateStudentStatus}
        onUpdateNotes={updateNotes}
        onViewJobPosting={(app) => setJobPostingApp(app)}
        hasNestedModalOpen={jobPostingApp !== null}
      />

      <JobPostingModal application={jobPostingApp} onClose={() => setJobPostingApp(null)} />

      <ResetDemoModal
        isOpen={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={() => {
          resetDemoData();
          handleClearFilters();
          setSelectedAppId(null);
          setResetModalOpen(false);
        }}
      />
    </div>
  );
}

export default App;
