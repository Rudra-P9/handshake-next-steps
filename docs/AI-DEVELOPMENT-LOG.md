# AI Development Log

## Stage 1 & 2
- **Environment Finding:** Running `npm create vite@latest` and `npm install` inside the macOS sandbox exited with code 139 (`ERROR: SecItemCopyMatching failed -50`) due to network/keychain restrictions. Running `npm install` with `BypassSandbox: true` resolved it cleanly.
- **Visual Reference Correction:** Initial Stage 2 had a `Tracker` tab in the top header and counts in status tabs. After inspecting `01-tracker.png` and `02-filters.png`, the top navigation was corrected to `Jobs | Search | Saved` (with `Saved` active), status tabs were simplified, and `FilterDrawer` was updated to match `Status (Primary / Alternate)` and `Date added to tracker (Added after / Added before)`.

## Stage 4 & Addendum
- **Product-Owner Feedback (Donut Chart & Persistent Shell):** Added `ApplicationOverviewChart.tsx` as a lightweight custom SVG donut chart (zero external charting dependencies) beside `NextStepsSection`, and refactored `App.tsx` + `Sidebar.tsx` into a full-viewport `h-dvh` shell with independent scrolling so the sidebar and top navigation stay visible while scrolling.
- **Nested Escape Bug Caught by E2E:** Playwright caught that pressing `Escape` on `JobPostingModal` also closed the underlying `ApplicationDrawer`. Fixed by passing `hasNestedModalOpen` to `ApplicationDrawer`.
