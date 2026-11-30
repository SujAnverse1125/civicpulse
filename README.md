# CivicPulse — Samadhan Radar



https://github.com/user-attachments/assets/350bc8b3-5a3b-4b41-9831-ad122cd57c31



A frontend-only prototype for a civic grievance operations platform. It presents the planned experience for predictive SLA-breach prevention, repeat-complaint and hotspot intelligence, and explainable escalation.

## What the prototype shows

- **Overview:** ward-level service metrics, risk queue, hotspot map, team capacity, and recent complaints.
- **Complaints:** searchable sample tickets, filters, complaint details, and a local-only intake form.
- **SLA predictions:** simulated risk scores, breach estimates, reason codes, and suggested interventions.
- **Hotspots & repeats:** illustrative map cells and separate duplicate, repeat, cluster, and suspected false-closure concepts.
- **Escalations:** human-review recommendations with local approve/decline interactions.
- **Team capacity:** simulated crew workloads and a suggested reassignment.
- **AI assistant:** preset demo responses based on the sample complaints.
- **Leadership view:** illustrative city and ward metrics.

## Run locally

Open `index.html` in a browser. No build step, backend, or package installation is required.

## Data and behavior

This is a visual prototype, not a working municipal system. All complaints, scores, probabilities, maps, workloads, and KPIs are simulated. The assistant uses preset responses. Form submissions and escalation decisions only change the current browser session; nothing is persisted or sent to a service.

## Project layout

- `index.html` — application shell and navigation.
- `app.js` — sample data, screen rendering, and demo-only interactions.
- `styles.css` — responsive visual system and dashboard layouts.
- `docs/ARCHIFY_VIDEO_BRIEF.md` — source-grounded storyboard and prompt for creating an Archify walkthrough video.

## Archify walkthrough

Use an Archify-enabled coding agent in this repository and ask it to follow [`docs/ARCHIFY_VIDEO_BRIEF.md`](./docs/ARCHIFY_VIDEO_BRIEF.md). The brief requests an 18-second story and explicitly distinguishes simulated frontend behavior from future backend plans.
