# ECHO roadmap

Initial v0.1.0 scope is implemented. Priorities: (1) publish a development route and genuine rendered gameplay cover; (2) owner tests microphone permissions and continuous recognition on Android Chrome, including pauses and resumed speech; (3) check audible deletion tone and latency on physical hardware; (4) fix confirmed defects without expanding scope. Unsupported Web Speech browsers should display a concise compatibility message rather than fake transcription. No new modes or features are authorized. Owner feedback follows development deployment, not a prerequisite.

## v0.2
Owner playtest smoothness, Spanish/English and other languages, first-load download and mobile inference speed; tune VAD and timing from observed behavior. Live browser smoke and actual multilingual model run remain outstanding.

## v0.3
Verify real alternating multilingual audio on physical devices, especially without pauses, compare latency and accuracy; tune boundary/queue limits or evaluate dedicated code-switch-trained recognizer if needed. Synthetic checks do not certify recognition.

## v0.4
English-only playtest, compare spoken words with interim and final results, measure actual speech-to-text latency and word error rate using recorded consented samples if available. If browser accuracy remains insufficient, evaluate dedicated English streaming ASR rather than hard-coded substitutions. Old multilingual work is archived in source and not active.

## v0.5
Test literal mode on real audio: stretched vowel, repeated syllables, ordinary English, silence and sustained sounds; measure model warm-up, inference time and memory on Android. Compare to native words mode. Refine alignment and consider stronger phoneme models only if device budget allows.

## v0.6
Owner playtests bubble sizing, phrase separation, float/pop timing and multiple bubbles on mobile. Verify effect switching, theme and literal compatibility. Add additional effects only after direction chosen.

## v0.7
Owner playtest each effect on mobile, especially legibility, animation, interaction and sound; verify physical microphone, browser smoke and representative cover capture. Refine individual effects based on feedback.

## v0.8
Owner playtest all worlds, real microphone signal availability in Words mode and Literal, visual/material quality, contrast and mobile frame rate. Verify actual browser smoke and deployment. Refine specific behaviors against feedback.
