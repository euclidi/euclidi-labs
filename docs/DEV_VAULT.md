# Dev catalog

Dev opens a compact keyboard-accessible keypad dialog inside the main catalog. After successful server verification, the UI replaces the public collection with a remote development catalog; Lock clears the session and unloads the build. The legacy Dev route redirects to the main catalog. No local package import is required by the new UI.

Backend design: dedicated private `euclidi-dev-builds` storage bucket, server-side PIN verification with a global attempt limit, temporary signed build URLs, and encrypted package decoding in a sandboxed iframe. No PIN or model binaries belong in the public repository. A four-digit PIN is a convenience gate, not strong account authentication; shared lockouts can deny access temporarily.

Status: private storage and verification schema created. Edge function euclidi-dev-access is now deployed and ACTIVE (v1). Verified the PIN verifier is executable by service_role only, not anonymous or authenticated clients. The gate contains zero initialized rows and the private bucket contains zero published build objects. PIN initialization and binary package transfer remain blocked. Browser and live Pages tests are unverified. The catalog fails closed; remote playground delivery is not yet operational.
