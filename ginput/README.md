# GINPUT

Development 0.2.0-dev — [Launch](https://euclidi.github.io/euclidi-labs/ginput/). Connect a controller and press a button. Select a device, run the 10-second hands-off test or slow range sweep. The deadzone slider previews a filter without changing measurements. Windows PowerShell companion reads XInput slots 0–3 and exports CSV; run powershell -NoProfile -File .\GINPUT-XInput.ps1 and import the output. No administrator access, game changes or network. Browser values can differ from XInput. Unmapped controllers show raw axes/buttons. Serve root with python3 -m http.server 8123; run node ginput/test.mjs. [Spec](SPEC.md) · [Roadmap](ROADMAP.md) · [Status](STATUS.md).

## Revision 0.2

Rest duration 10/30/60 seconds with two-second hands-off preparation. Test threshold is recorded independently of preview slider. Nonstandard controllers support explicit four-axis mapping. Native CSV validates signed decimal integers, button masks, timestamps and coverage, and compares peak displacement to the browser rest result. Native -CaptureOnly skips console keyboard polling; output is timestamped and existing files are not overwritten. Native and browser captures are separate observations, not synchronized hardware traces.
