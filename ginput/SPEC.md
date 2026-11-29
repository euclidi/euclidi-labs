# Approved scope

Owner approved hybrid browser Gamepad API and Windows XInput companion, 2026-11-28. Live two-stick X/Y, radial magnitude, deadzone preview, 10-second rest test, traces, bias, peak, P95, jitter, peak + 1% recommendation, angular sweep and maximum travel, triggers/buttons, device selection. Native script reads signed integer axes and captures local CSV; browser import normalizes and reverses Y. No injection, remapping, calibration writes, backend or telemetry. Purpose-built grayscale DOM/CSS and Canvas numeric plot, no game art. Acceptance: numeric tests, desktop/mobile synthetic smoke, native layout check, physical owner testing. Browser data may be driver-filtered.

## Diagnostic refinements

Explicit manual axis selection for unmapped devices; no automatic axis inference. Rest test has a two-second settling period and a fixed test threshold, with 10/30/60-second durations. Native CSV captures preserve trigger and button values; short or sparse captures are labeled. Separate captures compare peak displacement, not synchronized samples. These are usability refinements within the approved read-only hybrid architecture.
