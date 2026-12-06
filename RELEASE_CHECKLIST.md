# AcademicOS v1.0.0 — release acceptance and follow-up checks

Initial stable personal-use release approved on the basis of the passing candidate tests and owner-reported acceptance. Not an independent security certification. Extended live checks below remain open unless specifically evidenced. Use synthetic records or a separate authorized test account; do not clear or overwrite the owner's workspace.

## Automated source checks

- [x] HBUT grade calculation and boundary tests
- [x] Workspace, route and render regression tests
- [x] Research type, progress and deadline tests
- [x] Exam deduplication and start/end boundary tests
- [x] Synchronization throttle, backoff and editor guards (mocked)
- [x] Import validation, real dates and numeric boundaries
- [x] Manifest and static security configuration checks

Run:
```sh
node academic-grading.test.js
node workspace.test.js
```

## Live verification — pending

- [x] Cloudflare Pages reported successful deployment of v0.9.0 commit 5dfebd5 (GitHub check).
- [ ] Independently confirm the official production URL serves the expected version.
- [ ] Export and privately retain a backup; verify import using a separate test account.
- [ ] Verify actual owner-only RLS CRUD and denial of cross-account/anonymous access; confirm signups are disabled.
- [ ] Test sign-in with and without Remember me; refresh, sign-out, cross-tab sign-out, expiry and recovery.
- [ ] Verify edits, deletes, and conflict handling across two devices; test offline/reconnect without unintended writes.
- [ ] Verify schedule transitions and calendar week boundaries against actual academic records.
- [ ] Test every route at 320, 375, 390, 430, 768, 1024, 1366, 1920 and 2560 CSS px, including landscape, browser zoom, touch and keyboard.
- [ ] Check Android Chrome and iOS Safari plus desktop Chrome/Edge; verify both themes, drawer, dialogs and tables.
- [ ] Test optional installation and launch on supported devices; confirm no offline record cache.
- [ ] Verify deployed security headers and review browser console/network errors.
- [ ] Resolve or explicitly accept public static profile photograph exposure; removal from the current tree does not erase prior Git history or cached copies.

The source checks do not verify the production database, real-device layout, or deployed HTTP response. Installation depends on browser support. AcademicOS requires network access; no offline writes or private-record service worker cache.

## Additional automated verification
- [x] Release checks workflow 47630678659 passed all source suites and the complete synthetic Chromium smoke test (commit d2855e0), including ten viewport combinations, navigation, theme and sign-out. This is separate from physical-device and production checks.

## Acceptance update — 2026-12-06
- Owner reports completing the in-chat acceptance checklist (phone/computer, version, navigation/themes, sign-in/Remember me/sign-out, cross-device sync, backup and photo exposure decision). These are owner-reported, not independently witnessed; the full live checklist remains subject to verification where not covered by that report.
- GitHub run 47620301578 passed all five source-test suites, but Playwright installation failed on ubuntu-26.04 before any browser checks ran. Pin the CI runner to ubuntu-24.04; require the complete browser suite to pass before release.

- GitHub run 47630525829 installed Chromium successfully and passed all ten viewport overflow/navigation checks. The final sign-out polling assertion failed because Playwright waitForFunction used eval blocked by CSP. The test now polls via direct browser evaluation without changing CSP, preserving the same assertion. Full rerun remains required.

## v1.0.0 promotion — 2026-12-06
- Owner confirmed the acceptance checklist and the passing workflow. Ten supplied desktop screenshots show the live v0.9.0 workspace. No additional application logic changed for the version promotion.
- [ ] Verify the version-only commit's CI and Cloudflare deployment; confirm v1.0.0 appears at the official URL.
- Remaining extended live checks above are not silently marked passed. The owner-reported acceptance and synthetic browser tests do not constitute independent verification of Supabase policies or all physical browsers. Public photograph exposure remains documented.
