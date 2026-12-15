# Enjy Beta • Android session checks

This branch is for local fixtures only. Never merge the beta packaging workflow into the release build. Each push builds two APKs using the same temporary debug signer within that run. Do not mix APKs from different runs. No production credentials, remote server, push registration or real member records are required.

1. Install EnjyBeta-1.apk alongside the official app. Open **Enjy Beta**, enter the demo account, enable biometric login, close and reopen the app.
2. Install EnjyBeta-2.apk as an update without uninstalling the first. Check for BETA 02, an open demo session and the enabled biometric indicator.
3. Simulate a failed profile read. Protected content must disappear. Tap Try again to resume without a password.
4. Sign out of the demo only. Cancel biometric verification once and retry. The account should open only after successful verification or explicit demo entry.
5. Report device model, Android version, stage and result. Do not share personal data or credentials.

The packaged guard and biometric module come from the pinned Wellness-hub commit in the workflow. The session, profile and navigation adapters are local fixtures. The pair checks storage continuity and retry handling, not a Play Store upgrade or Supabase token renewal.

For each subsequent change, pin the reviewed web commit, check the diff, run regression tests and repeat the device checks. Keep web fixes separate from test infrastructure. A release requires independent review and testing with the production-style shell and a dedicated test account. No automatic promotion.
