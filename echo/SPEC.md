# ECHO — approved initial specification

Approved 2026-11-28. Native HTML, CSS, JavaScript, Web Speech API and Web Audio API; no engine. Empty grayscale screen, approved Euclidi Games asset and catalog link, corner light/dark control, small monospace microphone prompt and blinking cursor. After permission, live interim and final transcription, three seconds of silence, reverse character deletion at 45 ms per character and a synthesized quiet tone per deletion. Speaking again interrupts deletion and appends to remaining text. Theme preference persists, but transcripts and audio do not. No score, menus, recording history or additional gameplay. Support responsive mobile and desktop layouts, keyboard focus, reduced motion, permission errors, recognition restarts and microphone release on page hide. Acceptance: initial view, voice lifecycle, silence/deletion, interrupt, theme and catalog return.

## v0.2 revision, owner-requested
Paced animated transcription and correction, adaptive reverse grapheme deletion, stable reading layout and softer sound; three-second silence retained. Automatic spoken-language detection is available via optional local multilingual Whisper Tiny/Transformers.js worker, without translation, preserving native mode for low-latency speech. No scores or menus. Minimal language switch added to avoid forcing a large download or slower local inference on mobile.

## v0.3 revision
Owner requested automatic language switching. Explicit language-token classification per clip replaces implicit default-English generation; independently decode each clip in its detected language, default auto mode, shorter speech boundaries and unobtrusive detected-language feedback. No guarantee of word-level code switching. Preserve original animation and native fallback.

## v0.4 — English refinement (owner supersedes multilingual direction)
English-only en-US continuous browser recognition, interim results enabled, no language switch or model download. Prioritize short presentation latency over artificial typing: bounded catch-up across frames, local corrections, monotonic result ledger with stale-final rejection after erasure. Preserve three-second silence, reverse animation, audio, themes and catalog navigation. No hard-coded correction of example words or claims of phoneme-level accuracy. Acoustic recognition is delegated to the browser service.

## v0.5 — literal English vocalization experiment
Owner reports stretched vowels and repeated syllables lost by lexical ASR. Add opt-in phoneme CTC path with acoustic duration-aware rendering, partial clip inference, local model and one unobtrusive mode control. Words mode remains default and unchanged. Phonetic spelling is approximate; no claim that arbitrary sounds or exact timing are recognized. This reuses the prior browser worker/Transformers architecture, with a different model; first-use download explicitly disclosed.

## v0.6 — first alternate speech effect
Owner requested bubbles that fill with words, float on phrase completion and pop into scattered letters. Preserve Terminal and both recognition paths. Add a small persistent effect toggle; CSS/DOM render with bounded animation objects and frame-time physics, automatic and touch/keyboard pop, subtle audio, theme-aware bubble materials. Default terminal retained. Bubble pause 0.85 s after final, 1.8 s if interim only; late-result grace 130 ms. No additional effects authorized yet.

## v0.7 — speech effect collection
Owner requested at least ten dynamic effects. Eleven experiences including Terminal and Bubbles, plus nine distinct formation/release motion systems. Native DOM/CSS and Web Audio, theme-aware visuals, persistent minimal selector, pointer interaction, bounded objects and reduced-motion adaptation. Recognition unchanged. Exact effect names and visual directions are implementation choices.

## v0.8 — approved creative overhaul
Replace v0.7 generic letter collection with ten miniature worlds plus Terminal: Living Bubbles, Terrarium, Liquid Language, Frost, Deep Sea, Contraption, Ink, Electrical Storm, Paper World, Culture. Use shared real PCM amplitude and autocorrelation pitch, bounded native raster renderer and independent scene simulation, touch interactions, release sounds, persistent menu, sample preview before microphone. Keep original English Words and experimental Literal recognition. No new backend or asset downloads for visuals. Stylized approximations rather than exact fluid/biology/electrical solvers.
