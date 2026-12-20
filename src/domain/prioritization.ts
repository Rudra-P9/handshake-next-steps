import { Application, TaskSource, TaskType, getEffectiveDisplayStatus } from './models';
import { toISODate } from './dateUtils';

export interface PrioritizedTask {
  id: string;
  applicationId: string;
  company: string;
  role: string;
  type: TaskType;
  title: string;
  dueDate: string;
  source: TaskSource;
  urgencyBucket: number;
  daysUntilDue: number;
  reason: string;
  isOverdue: boolean;
  isSuggested: boolean;
}

export interface PrioritizationOptions {
  now?: Date;
  followUpThresholdDays?: number;
  dismissedSuggestionIds?: Set<string>;
}

const CLOSED_STATUSES = new Set(['Hired', 'Declined']);

const TYPE_TIE_BREAKER: Record<TaskType, number> = {
  assessment_deadline: 0,
  upcoming_interview: 1,
  application_deadline: 2,
  student_follow_up: 3,
  suggested_follow_up: 4,
};

function parseDateOnly(isoDate: string): Date {
  const datePart = isoDate.slice(0, 10);
  return new Date(`${datePart}T00:00:00`);
}

export function diffCalendarDays(fromDate: Date, toDate: Date): number {
  const a = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const b = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

function getUrgencyBucket(daysUntilDue: number): number {
  if (daysUntilDue < 0) return 0; // Overdue
  if (daysUntilDue === 0) return 1; // Due today
  if (daysUntilDue <= 3) return 2; // Imminent (1-3 days)
  if (daysUntilDue <= 7) return 3; // Upcoming (4-7 days)
  return 4; // Later
}

function formatExplicitReason(type: TaskType, daysUntilDue: number): string {
  const typeLabel: Record<TaskType, string> = {
    assessment_deadline: 'Assessment',
    upcoming_interview: 'Interview',
    application_deadline: 'Application deadline',
    student_follow_up: 'Your reminder',
    suggested_follow_up: 'Suggested follow-up',
  };
  const label = typeLabel[type];
  if (daysUntilDue < -1) return `${label} overdue by ${Math.abs(daysUntilDue)} days`;
  if (daysUntilDue === -1) return `${label} overdue by 1 day`;
  if (daysUntilDue === 0) return `${label} due today`;
  if (daysUntilDue === 1) return `${label} due tomorrow`;
  return `${label} in ${daysUntilDue} days`;
}

export function getSuggestedFollowUpId(appId: string, status: string): string {
  return `suggested-followup-${appId}-${status}`;
}

export function computePrioritizedTasks(
  applications: Application[],
  options: PrioritizationOptions = {}
): PrioritizedTask[] {
  const now = options.now ?? new Date();
  const followUpThresholdDays = options.followUpThresholdDays ?? 14;
  const dismissedIds = options.dismissedSuggestionIds ?? new Set<string>();
  const results: PrioritizedTask[] = [];

  for (const app of applications) {
    const effectiveStatus = getEffectiveDisplayStatus(app);
    if (CLOSED_STATUSES.has(effectiveStatus)) {
      continue;
    }

    const activeExplicitTasks = app.tasks.filter((t) => {
      if (t.completedAt !== null || t.dismissedAt !== null) return false;
      // Application submission deadlines are only actionable while Saved
      if (t.type === 'application_deadline' && effectiveStatus !== 'Saved') {
        return false;
      }
      return true;
    });

    if (activeExplicitTasks.length > 0) {
      for (const task of activeExplicitTasks) {
        const due = parseDateOnly(task.dueDate);
        const daysUntilDue = diffCalendarDays(now, due);
        results.push({
          id: task.id,
          applicationId: app.id,
          company: app.company,
          role: app.role,
          type: task.type,
          title: task.title,
          dueDate: task.dueDate,
          source: task.source,
          urgencyBucket: getUrgencyBucket(daysUntilDue),
          daysUntilDue,
          reason: formatExplicitReason(task.type, daysUntilDue),
          isOverdue: daysUntilDue < 0,
          isSuggested: false,
        });
      }
      continue;
    }

    // Only suggest follow-ups for active post-application stages
    if (effectiveStatus !== 'Applied' && effectiveStatus !== 'Interviewing') {
      continue;
    }

    if (app.jobPosting.doNotContact) {
      continue;
    }

    const hasFollowUpInTimeline = app.timeline.some((evt) => evt.kind === 'follow_up_recorded');
    if (hasFollowUpInTimeline) {
      continue;
    }

    const suggestionId = getSuggestedFollowUpId(app.id, effectiveStatus);
    if (dismissedIds.has(suggestionId)) {
      continue;
    }

    const lastUpdated = parseDateOnly(app.updatedAt);
    const daysSinceUpdated = diffCalendarDays(lastUpdated, now);
    if (daysSinceUpdated >= followUpThresholdDays) {
      results.push({
        id: suggestionId,
        applicationId: app.id,
        company: app.company,
        role: app.role,
        type: 'suggested_follow_up',
        title: 'Consider following up',
        dueDate: toISODate(now),
        source: 'system_suggested',
        urgencyBucket: 5,
        daysUntilDue: 0,
        reason: `No activity for ${daysSinceUpdated} days since your last update`,
        isOverdue: false,
        isSuggested: true,
      });
    }
  }

  return results.sort((a, b) => {
    if (a.urgencyBucket !== b.urgencyBucket) return a.urgencyBucket - b.urgencyBucket;
    if (a.daysUntilDue !== b.daysUntilDue) return a.daysUntilDue - b.daysUntilDue;
    if (TYPE_TIE_BREAKER[a.type] !== TYPE_TIE_BREAKER[b.type]) {
      return TYPE_TIE_BREAKER[a.type] - TYPE_TIE_BREAKER[b.type];
    }
    const companyCmp = a.company.localeCompare(b.company);
    if (companyCmp !== 0) return companyCmp;
    return a.id.localeCompare(b.id);
  });
}

export function getTopTaskPerApplication(tasks: PrioritizedTask[]): Map<string, PrioritizedTask> {
  const map = new Map<string, PrioritizedTask>();
  for (const task of tasks) {
    if (!map.has(task.applicationId)) {
      map.set(task.applicationId, task);
    }
  }
  return map;
}
