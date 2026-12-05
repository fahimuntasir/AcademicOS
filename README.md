# AcademicOS v0.1 — local preview

A dependency-free responsive student workspace. Includes courses and credit-weighted scores, weekly timetable, dated schedule, assignments, research milestones, dark/light mode, JSON backup and restore. Starts empty; load fictional records in Settings.

## Test locally
Extract all files into one folder and open `index.html` in a browser. Alternatively serve the folder with `python -m http.server 8080` and open http://localhost:8080. No Node.js or database needed. Local browser storage may behave differently for file:// URLs.

## Publish the preview
1. Create a **new** repository `AcademicOS` in your GitHub account. For GitHub Free Pages hosting, use a public repository containing source code only. Do not change your existing portfolio repository.
2. Upload `index.html`, `style.css`, `app.js`, `README.md`, and `.nojekyll` into the repository root; commit to `main`.
3. Open Settings > Pages > Build and deployment > Deploy from a branch > main > / (root) > Save.
4. Visit the URL displayed by GitHub Pages after deployment.

## Privacy limitations
This is a functional **preview**, not a secure personal-record system. No login, cloud sync, official university connection, notifications or PWA/offline installation yet. Use fictional data only, particularly on GitHub Pages: the main portfolio and project pages share a browser origin, so JavaScript on either can access the same browser storage. The unique storage key prevents accidental collisions, not access. JSON backups are unencrypted. Do not commit real records, private documents, tokens or passwords. A future secure release should use an isolated origin, real authentication and server-enforced per-user database authorization (e.g. Supabase RLS). Verify connectivity from China first. GPA is not calculated until the university's grading rules are known.
