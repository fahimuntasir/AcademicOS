# Protected workspace setup
1. Export a private backup in Settings. Confirm existing owner-only SELECT and CRUD policies and disabled anonymous access/public signup.
2. In the existing Supabase SQL Editor run the entire supabase-protected-workspace-v102.sql transaction. No academic rows are modified.
3. Reload the official portal. Sign in normally. All mutation controls should be hidden. Click Manage and verify your existing password. The UI must fail closed if migration or authentication fails.
4. Before relying on security, use a separate authorized synthetic test account: verify normal-token SELECT succeeds for own rows, POST fails, PATCH/DELETE cannot change rows (may return 200 with an empty array), and cross-account access is denied. Confirm fresh password unlock allows only own-row writes. The initial read token must remain read-only while management is unlocked. Check all three restrictive policies.
5. Lock manually and verify writes with the old management token are denied. Repeat after five minutes without activity. Check wrong password, challenge reuse, session expiry, reload, Remember me, cross-tab sign-out, offline/reconnect. Use synthetic rows only. Never paste tokens or passwords into chat.
6. Existing permissive owner policies must remain in place. This migration is additive. SQL editor/service-role access is privileged.
## Limitations
Requires Supabase session_id and password AMR claims and auth.sessions creation timestamps. CI intercepts RPCs, not a live database. Manual revocation is best effort offline, with grant expiry as fallback. Protect the password and signed-in device. See https://supabase.com/docs/guides/auth/sessions and https://supabase.com/docs/guides/auth/jwt-fields.
