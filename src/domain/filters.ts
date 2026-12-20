import { Application, ApplicationStatus, getEffectiveDisplayStatus } from './models';

export type StatusTab = 'All' | ApplicationStatus;
export type SortField = 'updatedAt' | 'company' | 'role' | 'status';
export type SortDirection = 'asc' | 'desc';
export type InterviewPriority = 'Primary' | 'Alternate';
export type NextStepFilter = 'all' | 'actionable' | 'overdue' | 'none';

export interface FilterCriteria {
  search: string;
  statusTab: StatusTab;
  interviewPriorities: InterviewPriority[];
  addedAfter: string;
  addedBefore: string;
  nextStepFilter: NextStepFilter;
  sortField: SortField;
  sortDirection: SortDirection;
}

export function filterAndSortApplications(
  applications: Application[],
  criteria: FilterCriteria,
  prioritizedAppIds?: { actionableIds: Set<string>; overdueIds: Set<string> }
): Application[] {
  const query = criteria.search.trim().toLowerCase();

  const filtered = applications.filter((app) => {
    const effectiveStatus = getEffectiveDisplayStatus(app);

    if (criteria.statusTab !== 'All' && effectiveStatus !== criteria.statusTab) {
      return false;
    }

    if (query) {
      const matchesCompany = app.company.toLowerCase().includes(query);
      const matchesRole = app.role.toLowerCase().includes(query);
      if (!matchesCompany && !matchesRole) {
        return false;
      }
    }

    if (criteria.interviewPriorities.length > 0) {
      if (!app.interviewPriority || !criteria.interviewPriorities.includes(app.interviewPriority)) {
        return false;
      }
    }

    if (criteria.addedAfter && app.addedToTrackerAt < criteria.addedAfter) {
      return false;
    }

    if (criteria.addedBefore && app.addedToTrackerAt > criteria.addedBefore) {
      return false;
    }

    if (criteria.nextStepFilter !== 'all' && prioritizedAppIds) {
      if (
        criteria.nextStepFilter === 'actionable' &&
        !prioritizedAppIds.actionableIds.has(app.id)
      ) {
        return false;
      }
      if (criteria.nextStepFilter === 'overdue' && !prioritizedAppIds.overdueIds.has(app.id)) {
        return false;
      }
      if (criteria.nextStepFilter === 'none' && prioritizedAppIds.actionableIds.has(app.id)) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    let cmp = 0;
    switch (criteria.sortField) {
      case 'company':
        cmp = a.company.localeCompare(b.company);
        break;
      case 'role':
        cmp = a.role.localeCompare(b.role);
        break;
      case 'status':
        cmp = getEffectiveDisplayStatus(a).localeCompare(getEffectiveDisplayStatus(b));
        break;
      case 'updatedAt':
      default:
        cmp = a.updatedAt.localeCompare(b.updatedAt);
        break;
    }
    return criteria.sortDirection === 'asc' ? cmp : -cmp;
  });
}

export function getStatusCounts(applications: Application[]): Record<StatusTab, number> {
  const counts: Record<StatusTab, number> = {
    All: applications.length,
    Saved: 0,
    Applied: 0,
    Interviewing: 0,
    Hired: 0,
    Declined: 0,
  };

  for (const app of applications) {
    const status = getEffectiveDisplayStatus(app);
    counts[status] += 1;
  }

  return counts;
}
