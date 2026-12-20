import { describe, expect, it } from 'vitest';
import { getStatusCounts } from '../../src/domain/filters';
import { Application } from '../../src/domain/models';

function makeApp(
  id: string,
  employerStatus: Application['employerStatus'],
  studentStatus: Application['studentStatus'] = null
): Application {
  return {
    id,
    company: 'TestCo',
    companyInitials: 'T',
    companyColor: '#171717',
    role: 'Intern',
    location: 'Remote',
    employerStatus,
    studentStatus,
    interviewPriority: null,
    addedToTrackerAt: '2026-10-01',
    updatedAt: '2026-10-01',
    appliedAt: '2026-10-01',
    notes: '',
    tasks: [],
    timeline: [],
    jobPosting: { description: 'Desc', workType: 'Remote', doNotContact: false },
  };
}

describe('getStatusCounts (chart data)', () => {
  it('handles empty datasets without error', () => {
    const counts = getStatusCounts([]);
    expect(counts.All).toBe(0);
    expect(counts.Applied).toBe(0);
  });

  it('uses effective display status (studentStatus overrides employerStatus)', () => {
    const apps = [
      makeApp('1', 'Applied', null),
      makeApp('2', 'Applied', 'Interviewing'),
      makeApp('3', 'Hired', null),
    ];
    const counts = getStatusCounts(apps);
    expect(counts.All).toBe(3);
    expect(counts.Applied).toBe(1);
    expect(counts.Interviewing).toBe(1);
    expect(counts.Hired).toBe(1);
  });
});
