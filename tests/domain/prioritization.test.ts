import { describe, expect, it } from 'vitest';
import { computePrioritizedTasks, getSuggestedFollowUpId } from '../../src/domain/prioritization';
import { Application } from '../../src/domain/models';

const NOW = new Date('2026-10-15T12:00:00');

function makeApp(overrides: Partial<Application> = {}): Application {
  return {
    id: 'app-1',
    company: 'Acme Corp',
    companyInitials: 'A',
    companyColor: '#171717',
    role: 'Software Engineer Intern',
    location: 'Remote',
    employerStatus: 'Applied',
    studentStatus: null,
    interviewPriority: null,
    addedToTrackerAt: '2026-10-01',
    updatedAt: '2026-10-10',
    appliedAt: '2026-10-01',
    notes: '',
    tasks: [],
    timeline: [],
    jobPosting: {
      description: 'Test role',
      workType: 'Remote',
      doNotContact: false,
    },
    ...overrides,
  };
}

describe('computePrioritizedTasks', () => {
  it('prioritizes overdue deadlines before due-today and upcoming tasks', () => {
    const apps = [
      makeApp({
        id: 'app-upcoming',
        company: 'Beta',
        tasks: [
          {
            id: 't-upcoming',
            applicationId: 'app-upcoming',
            type: 'upcoming_interview',
            title: 'Phone screen',
            dueDate: '2026-10-17',
            isDateOnly: true,
            source: 'employer_simulated',
            createdAt: '2026-10-10',
            completedAt: null,
            dismissedAt: null,
          },
        ],
      }),
      makeApp({
        id: 'app-today',
        company: 'Alpha',
        tasks: [
          {
            id: 't-today',
            applicationId: 'app-today',
            type: 'student_follow_up',
            title: 'Follow up',
            dueDate: '2026-10-15',
            isDateOnly: true,
            source: 'student',
            createdAt: '2026-10-10',
            completedAt: null,
            dismissedAt: null,
          },
        ],
      }),
      makeApp({
        id: 'app-overdue',
        company: 'Gamma',
        tasks: [
          {
            id: 't-overdue',
            applicationId: 'app-overdue',
            type: 'assessment_deadline',
            title: 'Coding test',
            dueDate: '2026-10-13',
            isDateOnly: true,
            source: 'employer_simulated',
            createdAt: '2026-10-10',
            completedAt: null,
            dismissedAt: null,
          },
        ],
      }),
    ];

    const result = computePrioritizedTasks(apps, { now: NOW });
    expect(result.map((t) => t.id)).toEqual(['t-overdue', 't-today', 't-upcoming']);
    expect(result[0]?.isOverdue).toBe(true);
    expect(result[0]?.reason).toContain('overdue by 2 days');
    expect(result[1]?.reason).toContain('due today');
  });

  it('excludes completed and dismissed tasks', () => {
    const apps = [
      makeApp({
        tasks: [
          {
            id: 't-done',
            applicationId: 'app-1',
            type: 'assessment_deadline',
            title: 'Done test',
            dueDate: '2026-10-14',
            isDateOnly: true,
            source: 'employer_simulated',
            createdAt: '2026-10-10',
            completedAt: '2026-10-14',
            dismissedAt: null,
          },
        ],
      }),
    ];
    expect(computePrioritizedTasks(apps, { now: NOW })).toHaveLength(0);
  });

  it('excludes closed applications (Hired and Declined)', () => {
    const apps = [
      makeApp({ id: 'hired', employerStatus: 'Hired', updatedAt: '2026-09-01' }),
      makeApp({ id: 'declined', employerStatus: 'Declined', updatedAt: '2026-09-01' }),
    ];
    expect(computePrioritizedTasks(apps, { now: NOW })).toHaveLength(0);
  });

  it('suggests follow-up only after 14 calendar days of inactivity', () => {
    const app13Days = makeApp({ id: 'app-13', updatedAt: '2026-10-02' });
    const app14Days = makeApp({ id: 'app-14', updatedAt: '2026-10-01' });

    const result = computePrioritizedTasks([app13Days, app14Days], { now: NOW });
    expect(result).toHaveLength(1);
    expect(result[0]?.applicationId).toBe('app-14');
    expect(result[0]?.title).toBe('Consider following up');
    expect(result[0]?.id).toBe(getSuggestedFollowUpId('app-14', 'Applied'));
  });

  it('suppresses follow-up when student already followed up or employer says doNotContact', () => {
    const followedUp = makeApp({
      id: 'app-fu',
      updatedAt: '2026-09-20',
      timeline: [
        {
          id: 'e1',
          applicationId: 'app-fu',
          timestamp: '2026-09-25',
          source: 'student',
          kind: 'follow_up_recorded',
          summary: 'Sent follow-up',
        },
      ],
    });
    const noContact = makeApp({
      id: 'app-dnc',
      updatedAt: '2026-09-20',
      jobPosting: { description: 'Test', workType: 'Remote', doNotContact: true },
    });

    expect(computePrioritizedTasks([followedUp, noContact], { now: NOW })).toHaveLength(0);
  });

  it('does not recreate dismissed suggestions', () => {
    const app = makeApp({ id: 'app-old', updatedAt: '2026-09-20' });
    const dismissed = new Set([getSuggestedFollowUpId('app-old', 'Applied')]);
    expect(
      computePrioritizedTasks([app], { now: NOW, dismissedSuggestionIds: dismissed })
    ).toHaveLength(0);
  });

  it('excludes application_deadline tasks once the student has applied', () => {
    const appliedApp = makeApp({
      id: 'app-applied',
      employerStatus: 'Applied',
      tasks: [
        {
          id: 't-deadline',
          applicationId: 'app-applied',
          type: 'application_deadline',
          title: 'Submit before deadline',
          dueDate: '2026-10-16',
          isDateOnly: true,
          source: 'employer_simulated',
          createdAt: '2026-10-10',
          completedAt: null,
          dismissedAt: null,
        },
      ],
    });
    expect(computePrioritizedTasks([appliedApp], { now: NOW })).toHaveLength(0);
  });
});
