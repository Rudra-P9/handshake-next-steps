import { z } from 'zod';

export function isValidISODate(val: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const [y, m, d] = val.split('-').map(Number);
  if (!y || !m || !d) return false;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export const ISODateSchema = z.string().refine(isValidISODate, {
  message: 'Invalid YYYY-MM-DD calendar date',
});

export const ApplicationStatusSchema = z.enum([
  'Saved',
  'Applied',
  'Interviewing',
  'Hired',
  'Declined',
]);
export type ApplicationStatus = z.infer<typeof ApplicationStatusSchema>;

export const TaskTypeSchema = z.enum([
  'assessment_deadline',
  'upcoming_interview',
  'application_deadline',
  'student_follow_up',
  'suggested_follow_up',
]);
export type TaskType = z.infer<typeof TaskTypeSchema>;

export const EventSourceSchema = z.enum(['student', 'employer_simulated', 'system']);
export type EventSource = z.infer<typeof EventSourceSchema>;

export const TaskSourceSchema = z.enum(['student', 'employer_simulated', 'system_suggested']);
export type TaskSource = z.infer<typeof TaskSourceSchema>;

export const TaskSchema = z.object({
  id: z.string(),
  applicationId: z.string(),
  type: TaskTypeSchema,
  title: z.string().min(1),
  dueDate: ISODateSchema,
  isDateOnly: z.boolean().default(true),
  source: TaskSourceSchema,
  createdAt: ISODateSchema,
  completedAt: ISODateSchema.nullable().default(null),
  dismissedAt: ISODateSchema.nullable().default(null),
});
export type Task = z.infer<typeof TaskSchema>;

export const TimelineEventSchema = z.object({
  id: z.string(),
  applicationId: z.string(),
  timestamp: z.string(),
  source: EventSourceSchema,
  kind: z.enum([
    'status_change',
    'application_submitted',
    'interview_scheduled',
    'assessment_received',
    'follow_up_recorded',
    'task_completed',
    'note_added',
  ]),
  summary: z.string(),
});
export type TimelineEvent = z.infer<typeof TimelineEventSchema>;

export const JobPostingSchema = z.object({
  description: z.string(),
  workType: z.enum(['Remote', 'Hybrid', 'On-site']),
  compensation: z.string().optional(),
  employerContactNote: z.string().optional(),
  doNotContact: z.boolean().default(false),
});
export type JobPosting = z.infer<typeof JobPostingSchema>;

export const ApplicationSchema = z.object({
  id: z.string(),
  company: z.string(),
  companyInitials: z.string(),
  companyColor: z.string(),
  role: z.string(),
  location: z.string(),
  /** Simulated status as reported by the employer on Handshake */
  employerStatus: ApplicationStatusSchema,
  /** Optional personal status recorded by the student; does not alter employer records */
  studentStatus: ApplicationStatusSchema.nullable().default(null),
  /** Optional on-campus interview priority */
  interviewPriority: z.enum(['Primary', 'Alternate']).nullable().default(null),
  addedToTrackerAt: ISODateSchema,
  updatedAt: ISODateSchema,
  appliedAt: ISODateSchema.nullable().default(null),
  notes: z.string().default(''),
  tasks: z.array(TaskSchema).default([]),
  timeline: z.array(TimelineEventSchema).default([]),
  jobPosting: JobPostingSchema,
});
export type Application = z.infer<typeof ApplicationSchema>;

/**
 * Determines the effective display status for the Tracker UI.
 * If the student has recorded a personal status override, it is displayed
 * alongside an indicator that it is student-recorded and does not alter
 * the employer's official record.
 */
export function getEffectiveDisplayStatus(app: Application): ApplicationStatus {
  return app.studentStatus ?? app.employerStatus;
}

export const PersistedStateSchema = z.object({
  version: z.literal(1),
  initializedAt: z.string(),
  applications: z.array(ApplicationSchema),
  dismissedSuggestionIds: z.array(z.string()).default([]),
});
export type PersistedState = z.infer<typeof PersistedStateSchema>;
