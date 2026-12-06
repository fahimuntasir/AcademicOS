# AcademicOS

AcademicOS is an independent personal academic workspace, not an official university portal. Production: https://academicos-101.pages.dev/

## Features
- Research-first overview, profile, postgraduate and undergraduate records, scholarships and awards.
- Separate routine, schedule/exams and assignments, with linked course assessments and semester/week context.
- Daily, weekly, monthly and semester teaching calendars in China Standard Time.
- Degree-specific analytics, dark/light theme, responsive navigation and mobile record cards.
- Private Supabase records, JSON import/export, manual and automatic cloud synchronization.

## Architecture and deployment
Static HTML, CSS and native JavaScript; no third-party runtime dependencies. Cloudflare Pages deploys the GitHub main branch. The portfolio is a separate project and must not be changed. Frontend files: index.html (shell), style.css (responsive design), app.js (validation, academic views and rendering), academic-grading.js (HBUT grading), cloud.js (auth, synchronization and record operations), session-start.js (session restore), supabase-config.js (public configuration). The SQL migration is supabase-academic-v030.sql. Existing database schema and RLS are unchanged.

## Security and privacy
The frontend permits login and API requests only on the exact production origin. This is not server-side authorization: Supabase Auth and per-user RLS are the security boundary. Disable public signups and anonymous auth; verify owner-only CRUD. The publishable key is intended for frontend use; never commit privileged keys, passwords or academic records. Cloudflare _headers sets CSP, framing and privacy controls.
Access tokens and records stay in memory. Optional Remember me stores a rotating refresh token, user ID, local identifier and fixed 30-day expiry in localStorage on the production origin, using Web Locks for refresh coordination. Unsupported browsers use memory-only login. Sign-out attempts server revocation and clears local remembered sign-in; previously issued access tokens can remain valid until expiry. Use remembered sign-in only on trusted devices. The static profile photograph and university logos are publicly retrievable assets, not protected by sign-in. JSON backups are unencrypted; keep them private. Moving the photo to authenticated storage requires a separate migration.

## Synchronization and record safety
Manual Sync, plus read-only automatic sync approximately every 30 seconds while signed in, visible and idle. Auto-sync pauses during edits, imports, open navigation or focused content, and backs off on failures (up to 8 minutes); reconnect resets backoff. Unchanged markup is not replaced. Clock refresh runs separately at minute granularity while idle. Theme is saved locally. Updates and deletes check updated_at to avoid lost updates. No offline writes. Imports preserve existing IDs; bulk operations may partially complete if connectivity fails. Re-import the same file to reconcile missing records. A JSON update file (academicos-record-update-v1) supports only explicitly allowlisted fields on existing records with expected old values. Logical duplicates with different IDs may require review.

## Academic rules
HBUT undergraduate grading: score >= 60 passes; grade point = score/10 - 5 when passed, otherwise zero. GPA is credit weighted; average score is unweighted; pending scores are excluded from both and from earned credits. Cumulative GPA uses original courses, not rounded semester GPAs. Retake/replacement rules are unconfirmed. Master's GPA conversion is not assumed; official completed credits must be recorded explicitly. A finished assessment and a recorded result are distinct.
Written exams are linked to course records. Matching manual calendar entries appear with the linked exam rather than as duplicate cards; original records remain editable. Passing the scheduled end time does not automatically mark an exam completed. Teaching calendars use the recorded Monday start and inclusive week range; if only teaching-span data exists, label that fallback explicitly. No holiday exceptions are inferred. New courses require a degree; legacy unassigned records can be recovered in Settings.

## Tests
Run with Node.js (18+):
```sh
node academic-grading.test.js
node workspace.test.js
```
Tests use synthetic data and mock rendering/synchronization; no private records or production credentials. Before release, verify actual browsers at 320, 375, 390, 430, 768, 1024, 1366, 1920 and 2560 CSS px, both orientations, zoom, keyboard/touch and both themes. Test Android Chrome and iOS Safari, actual sign-in/restore/logout, two-device edits, expired sessions, and network failures. Code tests do not establish live compatibility or security certification.

## Scope
No public portfolio, document vault, official university integration or offline-write support. Research records now support optional explicit types (Research overview, Milestone, Literature, Publication, Thesis), reference/DOI text and journal/conference. Existing records are grouped for display without modifying stored values. The existing research JSON collection and RLS remain unchanged. Progress is optional for explicitly typed non-milestone records; legacy and milestone records still require it. Literature is excluded from deadline lists. This is metadata tracking, not a file vault or automatic bibliographic service. Authenticated profile storage remains future work. See Git history for prior releases.

## Application experience (v0.7.0)
The same AcademicOS monogram is used for sign-in, session restoration, navigation, favicon and installation icons. The web app manifest uses the production root as its start URL and standalone display mode. Installation is optional and browser-dependent; Settings contains platform instructions. No service worker is registered, no offline cache is added, and no authentication or record-storage changes are made. Network access and normal sign-in remain required. Browser installation and launch behavior must be verified on real devices.

## Release candidate (v0.9.0)
Calendar dates must be real dates between 1900 and 2100. Numeric import values reject boolean, array, object, empty-whitespace and nondecimal input; valid decimal strings remain compatible. Degree semester counts must be integers and the current semester may not exceed the total. Invalid existing records may need correction before loading a complete workspace. See RELEASE_CHECKLIST.md for source checks and outstanding live acceptance tests. These validation rules are retained in v1.0.0.

## Automated browser acceptance checks
A GitHub Actions release-check workflow runs the existing tests and a Chromium smoke test using synthetic records and intercepted network requests. It tests page-width overflow across ten viewport/orientation combinations and basic navigation, theme and sign-out behavior. It does not contact the live database or prove real-device compatibility. Review the Actions result before claiming success.

## v1.0.0 — Initial stable personal release
Released on 2026-12-06 on the basis of the passing source and synthetic Chromium checks for commit d2855e0, the owner's reported acceptance checklist, and desktop screenshots confirming the v0.9.0 live UI. The version promotion changes only the shell version and documentation, not application logic, database schema, authentication or records. This is a personal-use release, not a claim of independently audited production security or universal device compatibility. Remaining extended live checks are documented in RELEASE_CHECKLIST.md. The static profile photograph remains publicly accessible; authenticated storage is a future improvement. The next deployment and CI run must still be checked for the version-only commit.

## v1.0.1 — Overview credit summary
Current coursework includes registered course count and registered credits for the selected postgraduate semester (legacy unassigned courses are disclosed), completed final assessments, and pending results across postgraduate records. Official completed credits and required credits are separately labeled degree-level values, never inferred from assessment completion. Unknown official credits are not treated as zero. When current assessments finish, the panel becomes an awaiting-results/degree-credit summary when there is relevant data, without assuming graduation requirements have been met. No database migration or private-record changes.

## v1.0.2 — Protected workspace (migration required)
One global Manage button, default view mode, same-password verification, separate in-memory management session, five-minute idle lock, named delete confirmation, typed bulk-delete confirmation and a separate Danger zone. All client mutation requests require an active management session. The server migration `supabase-protected-workspace-v102.sql` must be applied and tested by the project owner. Until then, the new UI fails closed on unlock; previous database owner-only write policies remain effective for direct API calls, so server-enforced read-only mode is NOT yet active. The management challenge precedes fresh password authentication; restrictive insert/update/delete policies preserve existing owner-only policies. Remember me is unchanged. The management token is never persisted or refreshed. Grants expire and require existing auth sessions. A stolen unlocked token may be usable until expiry or revocation. Single-session-only auth is incompatible with the separate-session design unless retested. See PROTECTED_WORKSPACE.md.
