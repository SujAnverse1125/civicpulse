# Archify video brief

## Goal

Create a concise, source-grounded walkthrough of the CivicPulse / Samadhan Radar frontend prototype. Target 18 seconds total, with a clear opening, one end-to-end complaint journey, and a short closing message.

## Source of truth

Read `README.md`, `index.html`, `app.js`, and `styles.css`. The product is currently a static frontend with in-memory sample data. It has no backend, trained prediction model, live municipal data, real GIS, persistent actions, or live AI assistant.

Keep all numbers and examples visibly marked as simulated. Do not describe planned capabilities as already implemented.

## Story arc

| Time | Screen / visual | Narration / caption |
|---|---|---|
| 0–3s | Samadhan Radar overview and demo-mode label | “What if the city could spot a complaint at risk before its deadline?” |
| 3–7s | SLA prediction queue; highlight risk reasons on the Lane 4 drainage complaint | “CivicPulse brings risk signals and the reasons behind them into one view.” |
| 7–11s | Hotspot map and repeat-complaint view | “Repeated reports reveal where the same civic issue keeps coming back.” |
| 11–15s | Escalation recommendation; approve action | “A supervisor can review a resource-aware action before it is taken.” |
| 15–18s | Return to overview, show the three product pillars | “Predict earlier. Find recurring issues. Act with a human in the loop.” |

Use the real interface and sample case names from the source. Keep the sequence readable and avoid implying that the demo figures are real BMC outcomes.

## Prompt for an Archify-enabled agent

> Read `README.md`, `index.html`, `app.js`, `styles.css`, and this brief. Use Archify to create a source-backed architecture/story walkthrough of the existing CivicPulse frontend. Show this flow: demo complaint → simulated SLA risk and reasons → repeat/hotspot signal → human-reviewed escalation. Create a guided story with five scenes matching the timings in this brief, with concise captions and narration, for an approximately 18-second video. Use only facts and UI behavior present in the repository. Clearly retain the demo/simulated-data caveat. Export a video if the installed Archify workflow supports it, and report the output path and actual duration. Do not add a backend, claim real model accuracy, or overwrite project files.
