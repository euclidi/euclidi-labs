# Rain Room — release preparation audit (2026-11-29)

Original private archive SHA-256: 2a8ee31b16e7a0f7090ac4fd9ac99e003d9dcec415d1669aa542d2ceb9fe2b64.

Executed preparation: removed 11 unused movement-test animation clips and repacked referenced buffer views. Original clip, 102 joints, geometry and textures retained. Binary reduced from 14,423,536 to 14,114,640 bytes. The procedural scene code and all camera/effect systems are unchanged. The archive remains the canonical input; reproduce the cleaned candidate using tools/prepare_rain_room.py.

Executed numerical QA: 360/360 sampled poses; skeletal lengths preserved, finite unit quaternions, crossed knees, chin and lip anchor residuals under 0.003 m; ankle vertical range 0.03759 m. These are anchor measurements, not surface contact certification. New browser verification blocked by Chromium administrative navigation policy; prior v0.2 local render is not proof of the trimmed build or hosted playback.

Licensing: Sketchfab lists Adriana Ilma (animated), Jungle Jim, as CC Attribution: https://sketchfab.com/3d-models/adriana-ilma-animated-768362b84f1a4b74aade375fc47bdbc2 . Third-party Character Creator component/likeness permissions are not established by the listing. Reallusion EULA describes integration and non-extractability restrictions: https://www.reallusion.com/Content/EULA/EULA.htm . No model bytes were pushed publicly. Removing unused motion clips reduces the dependency review; it does not establish all remaining rights.

Hosting: catalog is committed in existing public Labs repository. No live scene endpoint yet. A remote renderer with appropriate rights and authenticated access is a candidate to avoid sending model geometry to browsers. Current connection cannot provision a dedicated repository or upload the private binary build. Do not mark release playable without actual deployment and browser verification. User delivery: direct browser playback only; no manual imports, downloads, launchers or replacement scenes.
