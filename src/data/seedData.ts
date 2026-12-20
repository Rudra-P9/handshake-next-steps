import { Application, ApplicationStatus } from '../domain/models';
import { addDays, toISODate } from '../domain/dateUtils';

interface SeedSpec {
  id: string;
  company: string;
  companyInitials: string;
  companyColor: string;
  role: string;
  location: string;
  employerStatus: ApplicationStatus;
  studentStatus?: ApplicationStatus | null;
  updatedOffsetDays: number;
  appliedOffsetDays: number | null;
  workType: 'Remote' | 'Hybrid' | 'On-site';
  compensation?: string;
  nextStepLabel?: string;
  taskSpec?: {
    id: string;
    type:
      'assessment_deadline' | 'upcoming_interview' | 'application_deadline' | 'student_follow_up';
    title: string;
    dueOffsetDays: number;
    source: 'student' | 'employer_simulated';
  };
  doNotContact?: boolean;
}

const SEED_SPECS: SeedSpec[] = [
  {
    id: 'app-01',
    company: 'Stripe',
    companyInitials: 'S',
    companyColor: '#635BFF',
    role: 'Software Engineer Intern (Summer 2027)',
    location: 'San Francisco, CA',
    employerStatus: 'Interviewing',
    updatedOffsetDays: -1,
    appliedOffsetDays: -12,
    workType: 'Hybrid',
    compensation: '$58/hr',
    taskSpec: {
      id: 'task-01',
      type: 'assessment_deadline',
      title: 'Complete HackerRank backend assessment',
      dueOffsetDays: 1,
      source: 'employer_simulated',
    },
  },
  {
    id: 'app-02',
    company: 'Figma',
    companyInitials: 'F',
    companyColor: '#0ACF83',
    role: 'Product Engineering Intern',
    location: 'New York, NY',
    employerStatus: 'Interviewing',
    updatedOffsetDays: -2,
    appliedOffsetDays: -16,
    workType: 'Hybrid',
    compensation: '$55/hr',
    taskSpec: {
      id: 'task-02',
      type: 'upcoming_interview',
      title: 'Technical phone screen with Frontend team',
      dueOffsetDays: 2,
      source: 'employer_simulated',
    },
  },
  {
    id: 'app-03',
    company: 'Datadog',
    companyInitials: 'D',
    companyColor: '#632CA6',
    role: 'Software Engineer Intern - Distributed Systems',
    location: 'New York, NY',
    employerStatus: 'Saved',
    updatedOffsetDays: -3,
    appliedOffsetDays: null,
    workType: 'Hybrid',
    compensation: '$52/hr',
    taskSpec: {
      id: 'task-03',
      type: 'application_deadline',
      title: 'Submit application before priority deadline',
      dueOffsetDays: 3,
      source: 'employer_simulated',
    },
  },
  {
    id: 'app-04',
    company: 'Linear',
    companyInitials: 'L',
    companyColor: '#5E6AD2',
    role: 'Frontend Engineering Intern',
    location: 'Remote',
    employerStatus: 'Applied',
    updatedOffsetDays: -15,
    appliedOffsetDays: -15,
    workType: 'Remote',
    compensation: '$50/hr',
  },
  {
    id: 'app-05',
    company: 'Vercel',
    companyInitials: 'V',
    companyColor: '#171717',
    role: 'Developer Experience Intern',
    location: 'Remote',
    employerStatus: 'Applied',
    updatedOffsetDays: -4,
    appliedOffsetDays: -10,
    workType: 'Remote',
    compensation: '$50/hr',
    taskSpec: {
      id: 'task-05',
      type: 'student_follow_up',
      title: 'Send thank-you note to campus recruiter',
      dueOffsetDays: 0,
      source: 'student',
    },
  },
  {
    id: 'app-06',
    company: 'Notion',
    companyInitials: 'N',
    companyColor: '#171717',
    role: 'Software Engineering Intern',
    location: 'San Francisco, CA',
    employerStatus: 'Applied',
    updatedOffsetDays: -18,
    appliedOffsetDays: -18,
    workType: 'Hybrid',
    compensation: '$54/hr',
    doNotContact: true,
  },
  {
    id: 'app-07',
    company: 'Atlassian',
    companyInitials: 'A',
    companyColor: '#0052CC',
    role: 'Software Developer Intern',
    location: 'Austin, TX',
    employerStatus: 'Interviewing',
    updatedOffsetDays: -2,
    appliedOffsetDays: -20,
    workType: 'Hybrid',
    compensation: '$48/hr',
    taskSpec: {
      id: 'task-07',
      type: 'upcoming_interview',
      title: 'System design & behavioral loop',
      dueOffsetDays: 5,
      source: 'employer_simulated',
    },
  },
  {
    id: 'app-08',
    company: 'Ramp',
    companyInitials: 'R',
    companyColor: '#E4F222',
    role: 'Backend Software Engineer Intern',
    location: 'New York, NY',
    employerStatus: 'Applied',
    updatedOffsetDays: -1,
    appliedOffsetDays: -8,
    workType: 'On-site',
    compensation: '$60/hr',
    taskSpec: {
      id: 'task-08',
      type: 'assessment_deadline',
      title: 'Complete CodeSignal general coding assessment',
      dueOffsetDays: -1, // Overdue
      source: 'employer_simulated',
    },
  },
  {
    id: 'app-09',
    company: 'Plaid',
    companyInitials: 'P',
    companyColor: '#111111',
    role: 'Software Engineer Intern - API Platform',
    location: 'San Francisco, CA',
    employerStatus: 'Saved',
    updatedOffsetDays: -5,
    appliedOffsetDays: null,
    workType: 'Hybrid',
    compensation: '$53/hr',
    taskSpec: {
      id: 'task-09',
      type: 'application_deadline',
      title: 'Application closes on Handshake',
      dueOffsetDays: 7,
      source: 'employer_simulated',
    },
  },
  {
    id: 'app-10',
    company: 'Duolingo',
    companyInitials: 'D',
    companyColor: '#58CC02',
    role: 'Software Engineer Intern',
    location: 'Pittsburgh, PA',
    employerStatus: 'Hired',
    updatedOffsetDays: -6,
    appliedOffsetDays: -45,
    workType: 'On-site',
    compensation: '$50/hr',
  },
  {
    id: 'app-11',
    company: 'HubSpot',
    companyInitials: 'H',
    companyColor: '#FF7A59',
    role: 'Frontend Software Engineer Intern',
    location: 'Cambridge, MA',
    employerStatus: 'Declined',
    updatedOffsetDays: -9,
    appliedOffsetDays: -32,
    workType: 'Hybrid',
    compensation: '$46/hr',
  },
  {
    id: 'app-12',
    company: 'Cloudflare',
    companyInitials: 'C',
    companyColor: '#F38020',
    role: 'Systems Engineering Intern',
    location: 'Austin, TX',
    employerStatus: 'Applied',
    updatedOffsetDays: -7,
    appliedOffsetDays: -7,
    workType: 'Hybrid',
    compensation: '$49/hr',
  },
  {
    id: 'app-13',
    company: 'Airtable',
    companyInitials: 'A',
    companyColor: '#18BFFF',
    role: 'Full Stack Software Engineer Intern',
    location: 'San Francisco, CA',
    employerStatus: 'Applied',
    updatedOffsetDays: -16,
    appliedOffsetDays: -16,
    workType: 'Hybrid',
    compensation: '$52/hr',
  },
  {
    id: 'app-14',
    company: 'Shopify',
    companyInitials: 'S',
    companyColor: '#95BF47',
    role: 'Backend Engineering Intern',
    location: 'Remote',
    employerStatus: 'Saved',
    updatedOffsetDays: -2,
    appliedOffsetDays: null,
    workType: 'Remote',
    compensation: '$47/hr',
  },
  {
    id: 'app-15',
    company: 'MongoDB',
    companyInitials: 'M',
    companyColor: '#00ED64',
    role: 'Software Engineering Intern - Core Server',
    location: 'New York, NY',
    employerStatus: 'Interviewing',
    updatedOffsetDays: -3,
    appliedOffsetDays: -21,
    workType: 'Hybrid',
    compensation: '$54/hr',
  },
  {
    id: 'app-16',
    company: 'Twilio',
    companyInitials: 'T',
    companyColor: '#F22F46',
    role: 'Software Engineer Intern',
    location: 'Remote',
    employerStatus: 'Declined',
    updatedOffsetDays: -14,
    appliedOffsetDays: -38,
    workType: 'Remote',
    compensation: '$45/hr',
  },
  {
    id: 'app-17',
    company: 'Dropbox',
    companyInitials: 'D',
    companyColor: '#0061FF',
    role: 'Software Engineering Intern',
    location: 'San Francisco, CA',
    employerStatus: 'Applied',
    updatedOffsetDays: -5,
    appliedOffsetDays: -5,
    workType: 'Remote',
    compensation: '$53/hr',
  },
  {
    id: 'app-18',
    company: 'Asana',
    companyInitials: 'A',
    companyColor: '#F06A6A',
    role: 'Product Engineer Intern',
    location: 'San Francisco, CA',
    employerStatus: 'Applied',
    studentStatus: 'Interviewing',
    updatedOffsetDays: -1,
    appliedOffsetDays: -11,
    workType: 'Hybrid',
    compensation: '$51/hr',
  },
  {
    id: 'app-19',
    company: 'Snowflake',
    companyInitials: 'S',
    companyColor: '#29B5E8',
    role: 'Database Engineering Intern',
    location: 'San Mateo, CA',
    employerStatus: 'Saved',
    updatedOffsetDays: -8,
    appliedOffsetDays: null,
    workType: 'On-site',
    compensation: '$56/hr',
  },
  {
    id: 'app-20',
    company: 'Coinbase',
    companyInitials: 'C',
    companyColor: '#0052FF',
    role: 'Software Engineer Intern',
    location: 'Remote',
    employerStatus: 'Applied',
    updatedOffsetDays: -11,
    appliedOffsetDays: -11,
    workType: 'Remote',
    compensation: '$57/hr',
  },
  {
    id: 'app-21',
    company: 'Square',
    companyInitials: 'S',
    companyColor: '#171717',
    role: 'Software Engineering Intern - Payments',
    location: 'Oakland, CA',
    employerStatus: 'Hired',
    updatedOffsetDays: -12,
    appliedOffsetDays: -50,
    workType: 'Hybrid',
    compensation: '$52/hr',
  },
  {
    id: 'app-22',
    company: 'Pinterest',
    companyInitials: 'P',
    companyColor: '#E60023',
    role: 'Full Stack Engineering Intern',
    location: 'San Francisco, CA',
    employerStatus: 'Applied',
    updatedOffsetDays: -6,
    appliedOffsetDays: -6,
    workType: 'Hybrid',
    compensation: '$53/hr',
  },
];

export function generateSeedApplications(now: Date = new Date()): Application[] {
  return SEED_SPECS.map((spec) => {
    const updatedAt = toISODate(addDays(now, spec.updatedOffsetDays));
    const appliedAt =
      spec.appliedOffsetDays !== null ? toISODate(addDays(now, spec.appliedOffsetDays)) : null;

    const tasks = spec.taskSpec
      ? [
          {
            id: spec.taskSpec.id,
            applicationId: spec.id,
            type: spec.taskSpec.type,
            title: spec.taskSpec.title,
            dueDate: toISODate(addDays(now, spec.taskSpec.dueOffsetDays)),
            isDateOnly: true,
            source: spec.taskSpec.source,
            createdAt: updatedAt,
            completedAt: null,
            dismissedAt: null,
          },
        ]
      : [];

    const timeline = [];
    if (appliedAt) {
      timeline.push({
        id: `evt-${spec.id}-applied`,
        applicationId: spec.id,
        timestamp: appliedAt,
        source: 'student' as const,
        kind: 'application_submitted' as const,
        summary: `Applied to ${spec.role} at ${spec.company}`,
      });
    }
    if (spec.employerStatus !== 'Saved' && spec.employerStatus !== 'Applied') {
      timeline.push({
        id: `evt-${spec.id}-status`,
        applicationId: spec.id,
        timestamp: updatedAt,
        source: 'employer_simulated' as const,
        kind: 'status_change' as const,
        summary: `Employer updated status to ${spec.employerStatus}`,
      });
    }

    return {
      id: spec.id,
      company: spec.company,
      companyInitials: spec.companyInitials,
      companyColor: spec.companyColor,
      role: spec.role,
      location: spec.location,
      employerStatus: spec.employerStatus,
      studentStatus: spec.studentStatus ?? null,
      interviewPriority:
        spec.id === 'app-01' ? 'Primary' : spec.id === 'app-07' ? 'Alternate' : null,
      addedToTrackerAt: appliedAt ?? updatedAt,
      updatedAt,
      appliedAt,
      notes: '',
      tasks,
      timeline,
      jobPosting: {
        description: `Join ${spec.company} as a ${spec.role} in ${spec.location} (${spec.workType}). You will collaborate with product and infrastructure engineers to design, build, and ship reliable software for millions of users.`,
        workType: spec.workType,
        compensation: spec.compensation,
        doNotContact: spec.doNotContact ?? false,
      },
    };
  });
}
