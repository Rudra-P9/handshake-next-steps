# Handshake Next Steps

[![CI](https://github.com/Rudra-P9/handshake-next-steps/actions/workflows/ci.yml/badge.svg)](https://github.com/Rudra-P9/handshake-next-steps/actions/workflows/ci.yml)

**Know where you stand. Know what comes next.**

A working product engineering prototype extending Handshake's student-side job **Tracker** with actionable application management, explainable task prioritization, reminders, private notes, and an interactive application overview.

---

## Project Overview

Students tracking dozens of internship applications on Handshake can see *what* they applied to and its current status, but lack a centralized view of *what to do next*—upcoming assessments, interview prep, application deadlines, and follow-ups.

**Handshake Next Steps** improves this single existing flow (`Jobs > Saved > Tracker`) without rebuilding the broader Handshake platform.

## Demo

- **Live Deployment:** https://handshake-next-steps.vercel.app

## Features

- **Next Steps Queue:** Displays the top 3 highest-priority actionable tasks above the Tracker table (with a `View all` toggle), task-type icons, human-readable urgency labels (`Overdue`, `Due today`, `Due tomorrow`), priority explanations, and completion with **Undo**.
- **Interactive Application Overview:** Custom SVG donut chart showing `Saved`, `Applied`, `Interviewing`, `Hired`, and `Declined` counts and percentages. Clicking a segment or legend item filters the table and synchronizes with the status tabs.
- **Application Management Drawer:** Right-side drawer with employer-reported vs. student-recorded status (clearly separated), application dates, reminders CRUD (create, edit, complete, delete with validation), private notes, activity timeline with source attribution, and an explicit **View job posting** modal.
- **Original Tracker Fidelity:** Preserves Handshake's persistent sidebar, `Jobs | Search | Saved` top navigation, search, `Filters` drawer (`Primary`/`Alternate` interview status, `Date added to tracker`, and `Next Steps` filters), status tabs, and sortable 6-column table.
- **Versioned Persistence & Reset:** Persists all student-side changes in `localStorage` (`handshake_next_steps_v1`) with Zod validation, corrupted-data recovery, and a **Reset demo data** confirmation dialog.

## Running Locally

### Prerequisites
- **Node.js:** `>= 20.0.0` (tested on Node `v22.22.0`, see `.nvmrc`)
- **npm:** `>= 10.0.0`

### Setup & Commands
```bash
npm install
npm run dev          # Start Vite dev server (http://localhost:5173)
npm run format:check # Check Prettier formatting
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript strict type-check
npm test             # Run Vitest unit tests
npm run build        # Build production bundle to dist/
npx playwright test  # Run Playwright E2E & @axe-core/playwright audits
```

## Architecture

- **Domain (`src/domain/`):** Pure TypeScript models and Zod schemas (`models.ts`), deterministic prioritization engine with injectable clock (`prioritization.ts`), filtering/sorting (`filters.ts`), and date utilities (`dateUtils.ts`).
- **Data (`src/data/`):** Relative-date fictional seed generator (`seedData.ts`) and versioned `localStorage` repository (`storage.ts`).
- **State (`src/hooks/useTrackerState.ts`):** Centralized state layer synchronizing the Next Steps queue, Application Overview chart, table, drawer, and timeline.
- **UI (`src/components/`):** Modular React components using Tailwind CSS and Lucide icons, plus a zero-dependency custom SVG donut chart (`ApplicationOverviewChart.tsx`).

## AI Collaboration

This prototype was built using **ChatGPT** and **Google Antigravity** under human-led product direction:

- **Rules followed:** Human-led product decisions, stage-based implementation, review before expanding scope, verification through automated tests, no fabricated results, and no private information in public source code.
- **Genuine examples from development:**
  1. *Navigation & filter correction:* The initial AI implementation introduced an extra `Tracker` top navigation tab and generic filters. Both were corrected after comparing against actual Handshake reference screenshots.
  2. *Persistent sidebar on scroll:* The initial layout allowed the sidebar to scroll out of view. Following product-owner feedback, the shell was refactored to a full-viewport `h-dvh` layout with independent scrolling.
  3. *Interactive Application Overview chart:* Added beside Next Steps following product-owner feedback to give students an at-a-glance status breakdown.

## Engineering Decisions

- **Deterministic prioritization over an LLM:** Guarantees predictable, explainable, testable, local, and network-independent task ranking with an injectable clock.
- **`localStorage` over a backend:** Keeps the prototype self-contained, zero-config, and Vercel-ready while demonstrating versioned schema validation and error recovery.
- **Custom SVG over a charting library:** Avoids adding a large dependency for a single interactive donut chart.
- **Separate employer vs. student status:** Stores `employerStatus` and `studentStatus` independently so personal tracking never implies altering official employer records.

## Assumptions & Limitations

- Real company names are used, while job listings, application records, dates, and hiring outcomes are **fictional** (`Prototype with made-up data`).
- No connection to Handshake APIs, real recruiters, or email/push notifications.
- The **14-day follow-up threshold** is a configurable prototype assumption, not a universal rule.
- Data is stored locally in the browser; cross-tab synchronization is intentionally out of scope.
- Sidebar/header items outside `Jobs > Saved > Tracker` are contextual navigation only.

## Potential Product Impact

If shipped in production, success could be evaluated via:
- Percentage of active applicants completing at least one Next Step per week.
- Reduction in missed assessment or application deadlines.
- Student retention on the Tracker page.
