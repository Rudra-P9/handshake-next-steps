import { describe, expect, it } from 'vitest';
import { filterAndSortApplications, FilterCriteria } from '../../src/domain/filters';
import { Application } from '../../src/domain/models';

const BASE_CRITERIA: FilterCriteria = {
  search: '',
  statusTab: 'All',
  interviewPriorities: [],
  addedAfter: '',
  addedBefore: '',
  nextStepFilter: 'all',
  sortField: 'updatedAt',
  sortDirection: 'desc',
};

const APPS: Application[] = [
  {
    id: '1',
    company: 'Stripe',
    companyInitials: 'S',
    companyColor: '#635BFF',
    role: 'Backend Intern',
    location: 'SF',
    employerStatus: 'Interviewing',
    studentStatus: null,
    interviewPriority: 'Primary',
    addedToTrackerAt: '2026-10-05',
    updatedAt: '2026-10-12',
    appliedAt: '2026-10-05',
    notes: '',
    tasks: [],
    timeline: [],
    jobPosting: { description: 'Desc', workType: 'Hybrid', doNotContact: false },
  },
  {
    id: '2',
    company: 'Figma',
    companyInitials: 'F',
    companyColor: '#0ACF83',
    role: 'Frontend Intern',
    location: 'NYC',
    employerStatus: 'Applied',
    studentStatus: null,
    interviewPriority: null,
    addedToTrackerAt: '2026-10-01',
    updatedAt: '2026-10-10',
    appliedAt: '2026-10-01',
    notes: '',
    tasks: [],
    timeline: [],
    jobPosting: { description: 'Desc', workType: 'Hybrid', doNotContact: false },
  },
];

describe('filterAndSortApplications', () => {
  it('filters case-insensitively by company or role', () => {
    const res = filterAndSortApplications(APPS, { ...BASE_CRITERIA, search: 'frontend' });
    expect(res.map((a) => a.id)).toEqual(['2']);
  });

  it('filters by status tab, interview priority, and date added boundaries', () => {
    const res = filterAndSortApplications(APPS, {
      ...BASE_CRITERIA,
      statusTab: 'Interviewing',
      interviewPriorities: ['Primary'],
      addedAfter: '2026-10-04',
      addedBefore: '2026-10-06',
    });
    expect(res.map((a) => a.id)).toEqual(['1']);
  });

  it('sorts by company ascending', () => {
    const res = filterAndSortApplications(APPS, {
      ...BASE_CRITERIA,
      sortField: 'company',
      sortDirection: 'asc',
    });
    expect(res.map((a) => a.company)).toEqual(['Figma', 'Stripe']);
  });
});
