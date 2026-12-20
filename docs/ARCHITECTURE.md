# Architecture — Handshake Next Steps

## Layers
1. **Domain (`src/domain/`):**
   - `models.ts`: Zod schemas and TypeScript types for `Application`, `Task`, `TimelineEvent`, `JobPosting`, and `PersistedState`.
   - `prioritization.ts`: Pure TypeScript prioritization engine with injectable `now: Date` clock, urgency-based ranking, deterministic tie-breaking, and human-readable explanations.
   - `filters.ts`: Search, status tab, interview priority, date-added, next-step, and sorting logic.
   - `dateUtils.ts`: Calendar-day math and formatting (`MM/DD/YY`, `MMM D`, `YYYY-MM-DD`).
2. **Data (`src/data/`):**
   - `seedData.ts`: Generates 22 fictional applications with dates relative to initialization.
   - `storage.ts`: Versioned `localStorage` repository (`handshake_next_steps_v1`) with Zod validation, referential integrity checks, non-destructive unsupported-version handling, and quota/unavailable-storage fallbacks.
   - **Cross-tab limitation:** Cross-tab `storage` event synchronization is intentionally out of scope for this prototype.
3. **State (`src/hooks/useTrackerState.ts`):**
   - Centralized state with typed mutations (`completeTask`, `undoLastCompletion`, `addReminder`, `updateReminder`, `deleteReminder`, `updateStudentStatus`, `updateNotes`).
4. **Presentation (`src/components/`):**
   - `layout/`: `Sidebar`, `TopHeader`
   - `next-steps/`: `NextStepsSection`
   - `tracker/`: `TrackerToolbar`, `StatusTabs`, `FilterDrawer`, `ApplicationTable`, `StatusBadge`
   - `drawer/`: `ApplicationDrawer`, `ReminderForm`, `JobPostingModal`
