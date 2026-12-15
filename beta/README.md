# Enjy Lab
Local Android fixtures only. Keep the old Enjy Beta installed. The old CI debug key was temporary. This lab uses com.alignwithenjy.app.lab, a separate identifier from both prior test and store applications.

Only install the EnjyLab artifact, never unsigned-internal. Builds without ENJY_LAB_SIGNING_V1 verify the process with a disposable key and withhold installable packages. Signing runs separately from compilation. Do not change the signing secret between builds. Verify the certificate digest against the first persistent run.

Install stage 1, enable biometrics for the fixture and close the app. Install stage 2 without removing stage 1. Confirm the session, simulate a failed read and retry, then run the second account check. Verify the first account's saved login with biometrics. For subsequent releases install only the latest stage 2. Version codes increase with each new run. No real accounts, remote sessions or notifications are used.
