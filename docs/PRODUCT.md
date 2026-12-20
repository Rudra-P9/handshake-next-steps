# Product Specification — Handshake Next Steps

**Tagline:** Know where you stand. Know what comes next.

## Scope
Handshake Next Steps extends Handshake's student-side **Tracker** (`Jobs > Saved`) with actionable application management without rebuilding the broader Handshake platform.

## Core User Journey
Open Tracker → Identify an important next step → Open application details → Complete or manage the action → See the Tracker update immediately.

## Key Product Decisions
- **Employer vs. Student Status Separation:** `employerStatus` (simulated) and `studentStatus` (personal override) are stored separately. Personal status updates never imply altering official employer records.
- **14-Day Follow-Up Threshold:** Suggested follow-ups appear after 14 calendar days of inactivity only when the application is active (`Applied` or `Interviewing`), no explicit task is pending, no prior follow-up is recorded in the timeline, and `doNotContact` is false.
- **Prototype Disclosure:** A persistent "Prototype with made-up data" label is displayed in the sidebar and top header.
