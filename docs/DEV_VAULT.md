# Dev catalog

Dev opens a compact keyboard-accessible keypad dialog inside the main catalog. After successful server verification, the UI replaces the public collection with a remote development catalog; Lock clears the session and unloads the build. The legacy Dev route redirects to the main catalog. No local package import is required by the new UI.

Backend design: dedicated private `euclidi-dev-builds` storage bucket, server-side PIN verification with a global attempt limit, temporary signed build URLs, and encrypted package decoding in a sandboxed iframe. No PIN or model binaries belong in the public repository. A four-digit PIN is a convenience gate, not strong account authentication; shared lockouts can deny access temporarily.

Status: private storage and verification schema creation reported success. PIN initialization was blocked, edge deployment rejected the supplied project reference, and remote package transfer is not available in the current environment. The catalog fails closed until these are resolved. Browser and live Pages tests are not verified. Do not present as a functioning private remote hosting service yet.
