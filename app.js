const complaints = [
  { id: "BMC-118342", title: "Drain overflow near Lane 4", category: "Drainage", ward: "Ward 12", location: "Saheed Nagar · Lane 4", age: "2d 4h", remaining: "34h", risk: 82, probability: 81, severity: "High", status: "Work scheduled", reasons: ["Crew backlog", "Heavy rain forecast", "4th complaint in 60 days"], assignee: "Drain Crew SE-03", repeats: 4 },
  { id: "BMC-118337", title: "Streetlight not working", category: "Streetlights", ward: "Ward 12", location: "Janpath · near Market Square", age: "1d 6h", remaining: "9h", risk: 74, probability: 76, severity: "Medium", status: "Assigned", reasons: ["Material not in stock", "No field check-in"], assignee: "Electrical Team 2", repeats: 1 },
  { id: "BMC-118291", title: "Garbage not collected", category: "Sanitation", ward: "Ward 9", location: "Unit 3 · Plot 18", age: "18h", remaining: "22h", risk: 61, probability: 68, severity: "Medium", status: "Assigned", reasons: ["Collection route behind", "Nearby reports linked"], assignee: "Sanitation Route 9", repeats: 2 },
  { id: "BMC-118270", title: "Pothole on main road", category: "Roads", ward: "Ward 18", location: "Rasulgarh Square", age: "1d 18h", remaining: "51h", risk: 54, probability: 58, severity: "High", status: "Under review", reasons: ["Repeat location", "Contractor response slower than usual"], assignee: "Roads Team North", repeats: 3 },
  { id: "BMC-118244", title: "Water leak at junction", category: "Water supply", ward: "Ward 6", location: "Vani Vihar · Tankapani Rd", age: "7h", remaining: "41h", risk: 38, probability: 42, severity: "Medium", status: "Received", reasons: ["Awaiting first assignment"], assignee: "Unassigned", repeats: 1 },
  { id: "BMC-118203", title: "Blocked stormwater drain", category: "Drainage", ward: "Ward 12", location: "Saheed Nagar · Lane 2", age: "3d 1h", remaining: "Overdue 5h", risk: 93, probability: 94, severity: "Critical", status: "Escalated", reasons: ["SLA overdue", "Crew capacity gap", "Repeat hotspot"], assignee: "Drain Crew SE-03", repeats: 5 },
  { id: "BMC-118188", title: "Missed waste pickup", category: "Sanitation", ward: "Ward 9", location: "Unit 4 · Market Road", age: "12h", remaining: "30h", risk: 27, probability: 31, severity: "Low", status: "Work scheduled", reasons: ["Normal route capacity"], assignee: "Sanitation Route 9", repeats: 1 },
  { id: "BMC-118159", title: "Damaged footpath", category: "Roads", ward: "Ward 18", location: "Patia · KIIT Square", age: "21h", remaining: "48h", risk: 45, probability: 51, severity: "Medium", status: "Assigned", reasons: ["Inspection pending"], assignee: "Roads Team North", repeats: 2 }
];

const escalations = [
  { id: "ESC-04417", complaint: "BMC-118342", title: "Drain overflow near Lane 4", need: "Crew capacity", target: "Zonal Officer · South-East", priority: 91, reason: "Crew has 9 open jobs against a capacity of 5. A qualified crew is available nearby.", action: "Reassign to Crew SE-07", time: "12 min ago", state: "Pending" },
  { id: "ESC-04412", complaint: "BMC-118337", title: "Streetlight not working", need: "Material", target: "Ward Engineer · Ward 12", priority: 82, reason: "Replacement lamp is not available in the local store. Request stock transfer from Ward 10.", action: "Approve stock transfer", time: "38 min ago", state: "Pending" },
  { id: "ESC-04408", complaint: "BMC-118203", title: "Blocked stormwater drain", need: "Safety + capacity", target: "Zonal Officer · South-East", priority: 98, reason: "Complaint is overdue and linked to a repeat hotspot. Field inspection is needed today.", action: "Dispatch inspection crew", time: "1 hr ago", state: "Pending" },
  { id: "ESC-04391", complaint: "BMC-118270", title: "Pothole on main road", need: "Contractor", target: "Roads Department", priority: 69, reason: "Similar jobs assigned to this contractor have taken longer than the category average.", action: "Request updated work schedule", time: "3 hrs ago", state: "In review" }
];

const crewData = [
  { name: "Drain Crew SE-03", skill: "Drainage · 4 members", load: 180, jobs: 9, next: "Thu, 2:00 PM", state: "Over capacity", color: "red" },
  { name: "Drain Crew SE-07", skill: "Drainage · Roads · 5 members", load: 45, jobs: 2, next: "Available now", state: "Available", color: "green" },
  { name: "Electrical Team 2", skill: "Streetlights · 3 members", load: 95, jobs: 5, next: "Today, 11:00 AM", state: "Near capacity", color: "amber" },
  { name: "Sanitation Route 9", skill: "Waste collection · 6 members", load: 72, jobs: 6, next: "Today, 1:30 PM", state: "On track", color: "blue" }
];

const pages = {
  overview: "Overview",
  complaints: "Complaints",
  risk: "SLA predictions",
  hotspots: "Hotspots & repeats",
  escalations: "Escalations",
  capacity: "Team capacity",
  assistant: "AI assistant",
  leadership: "Leadership view"
};

let activePage = "overview";
let activeFilter = "All complaints";
let toastTimer;

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function riskClass(score) {
  if (score >= 75) return "critical";
  if (score >= 55) return "high";
  if (score >= 30) return "medium";
  return "low";
}

function riskLabel(score) {
  if (score >= 75) return "Critical";
  if (score >= 55) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}

function complaintRows(items = complaints) {
  return items.map((item) => `
    <tr>
      <td><button class="table-link" data-action="inspect" data-id="${item.id}">${item.id}</button></td>
      <td><div class="complaint-cell"><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.location)}</small></div></td>
      <td><span class="category-pill">${escapeHTML(item.category)}</span></td>
      <td>${escapeHTML(item.ward)}</td>
      <td><span class="risk-pill ${riskClass(item.risk)}"><i></i>${riskLabel(item.risk)} <b>${item.risk}</b></span></td>
      <td>${escapeHTML(item.remaining)}</td>
      <td><span class="status-text ${item.status === "Escalated" ? "status-alert" : ""}"><i></i>${escapeHTML(item.status)}</span></td>
      <td><button class="more-button" data-action="inspect" data-id="${item.id}" aria-label="Open complaint ${item.id}">···</button></td>
    </tr>`).join("");
}

function pageHeader(eyebrow, title, description, actions = "") {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div><div class="heading-actions">${actions}</div></div>`;
}

function metricCard(label, value, change, tone, icon, footnote = "") {
  return `<article class="metric-card"><div class="metric-top"><span>${label}</span><span class="metric-icon ${tone}">${icon}</span></div><div class="metric-value">${value}</div><div class="metric-bottom"><span class="change ${tone === "red" ? "change-red" : ""}">${change}</span><span>${footnote}</span></div></article>`;
}

function tableBlock(rows, options = {}) {
  const { compact = false, title = "Recent complaints", extra = "View all", noHeader = false, shown = 8, total = 128 } = options;
  return `<section class="panel ${compact ? "panel-compact" : ""}">
    ${noHeader ? "" : `<div class="panel-header"><div><h2>${title}</h2><p>Prioritised by predicted SLA risk</p></div><button class="text-button" data-page="complaints">${extra}<span>→</span></button></div>`}
    <div class="table-wrap"><table class="data-table"><thead><tr><th>REFERENCE</th><th>COMPLAINT</th><th>CATEGORY</th><th>WARD</th><th>RISK</th><th>SLA LEFT</th><th>STATUS</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
    ${compact ? "" : `<div class="table-footer"><span>Showing ${Math.min(shown, total)} of ${total} ${total === 128 ? "simulated complaints" : "matching demo complaints"}</span><button class="pagination-button" disabled>‹</button><button class="pagination-button current-page">1</button><button class="pagination-button">2</button><button class="pagination-button">3</button><button class="pagination-button">›</button></div>`}
  </section>`;
}

function riskBadge(item) {
  return `<span class="risk-pill ${riskClass(item.risk)}"><i></i>${riskLabel(item.risk)} <b>${item.risk}</b></span>`;
}

function miniTrend() {
  return `<svg class="trend-chart" viewBox="0 0 760 220" role="img" aria-label="Illustrative SLA compliance trend">
    <defs><linearGradient id="trendFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#128c83" stop-opacity=".18"/><stop offset="100%" stop-color="#128c83" stop-opacity="0"/></linearGradient></defs>
    <g class="chart-grid"><line x1="42" y1="30" x2="744" y2="30"/><line x1="42" y1="80" x2="744" y2="80"/><line x1="42" y1="130" x2="744" y2="130"/><line x1="42" y1="180" x2="744" y2="180"/></g>
    <g class="chart-labels"><text x="0" y="34">100%</text><text x="8" y="84">80%</text><text x="8" y="134">60%</text><text x="8" y="184">40%</text></g>
    <path class="chart-area" d="M42 138 C90 132 102 119 141 124 S202 118 240 108 S302 115 340 96 S402 99 440 83 S502 91 540 72 S602 83 640 61 S700 67 744 48 L744 180 L42 180 Z"/>
    <path class="chart-line" d="M42 138 C90 132 102 119 141 124 S202 118 240 108 S302 115 340 96 S402 99 440 83 S502 91 540 72 S602 83 640 61 S700 67 744 48"/>
    <g class="chart-xlabels"><text x="42" y="210">Nov 01</text><text x="176" y="210">Nov 08</text><text x="310" y="210">Nov 15</text><text x="444" y="210">Nov 22</text><text x="578" y="210">Nov 29</text><text x="700" y="210">Dec 01</text></g>
    <circle cx="744" cy="48" r="5" class="chart-point"/>
  </svg>`;
}

function mapCells() {
  const cells = [
    ["", "", "low", "", "medium", "", ""],
    ["", "low", "medium", "high", "medium", "low", ""],
    ["low", "medium", "high", "critical", "high", "medium", "low"],
    ["", "low", "medium", "high", "high", "low", ""],
    ["", "", "low", "medium", "low", "", ""]
  ];
  return `<div class="map-canvas"><div class="map-street street-one"></div><div class="map-street street-two"></div><div class="map-street street-three"></div><div class="map-label map-label-one">SAHEED NAGAR</div><div class="map-label map-label-two">WARD 12</div><div class="map-hex-grid">${cells.flat().map((cell, index) => cell
    ? `<button class="map-hex ${cell}" data-action="mapCell" data-cell="${index}" aria-label="${cell} hotspot cell"><span></span></button>`
    : `<span class="map-hex empty"></span>`).join("")}</div><div class="map-legend"><span><i class="legend-dot low"></i>Low</span><span><i class="legend-dot medium"></i>Watch</span><span><i class="legend-dot high"></i>High</span><span><i class="legend-dot critical"></i>Critical</span></div><div class="map-demo-label">ILLUSTRATIVE MAP</div></div>`;
}

function overviewPage() {
  const highRisk = complaints.filter((item) => item.risk >= 70).slice(0, 4);
  return `${pageHeader("TUESDAY, 1 DECEMBER 2026", "Good morning, Ananya <span class='wave'>✦</span>", "Here’s what needs attention across your ward today.", `<button class="button button-secondary" data-action="export">↓ <span>Export</span></button><button class="button button-primary" data-action="newComplaint">＋ <span>New complaint</span></button>`)}
    <div class="metric-grid">
      ${metricCard("Open complaints", "128", "↗ 12%", "blue", "▤", "vs. last week")}
      ${metricCard("At risk of SLA breach", "18", "6 need action today", "red", "◉", "across 4 categories")}
      ${metricCard("SLA compliance", "84.6%", "↗ 3.2%", "green", "✓", "vs. last 30 days")}
      ${metricCard("Repeat locations", "12", "4 chronic hotspots", "amber", "⌖", "in your ward")}
    </div>
    <div class="dashboard-grid main-dash-grid">
      <section class="panel chart-panel">
        <div class="panel-header"><div><h2>SLA compliance trend</h2><p>Resolved within target · last 30 days <span class="simulated-inline">SIMULATED</span></p></div><button class="select-button">Last 30 days <span>⌄</span></button></div>
        <div class="chart-summary"><strong>84.6%</strong><span class="change">↗ 3.2%</span><small>compared to previous period</small></div>
        <div class="chart-wrap">${miniTrend()}</div>
        <div class="chart-legend"><span><i class="legend-line"></i>This period</span><span><i class="legend-line legend-dash"></i>Previous period</span></div>
      </section>
      <section class="panel risk-panel">
        <div class="panel-header"><div><h2>Needs attention</h2><p>Predicted to breach within 48 hours</p></div><button class="round-arrow" data-page="risk">→</button></div>
        <div class="attention-list">${highRisk.map((item) => `<button class="attention-item" data-action="inspect" data-id="${item.id}"><span class="attention-score ${riskClass(item.risk)}">${item.risk}</span><span class="attention-copy"><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.ward)} · ${escapeHTML(item.remaining)} left</small></span><span class="attention-chevron">›</span></button>`).join("")}</div>
        <button class="panel-bottom-link" data-page="risk">View all 18 at-risk complaints <span>→</span></button>
      </section>
    </div>
    <div class="dashboard-grid secondary-dash-grid">
      <section class="panel map-panel">
        <div class="panel-header"><div><h2>Ward hotspot map</h2><p>Repeat complaints · last 30 days</p></div><button class="text-button" data-page="hotspots">Explore map <span>→</span></button></div>
        ${mapCells()}
      </section>
      <section class="panel quick-panel">
        <div class="panel-header"><div><h2>Team capacity</h2><p>Current workload vs. available capacity</p></div><button class="round-arrow" data-page="capacity">→</button></div>
        ${crewData.slice(0, 3).map((crew) => `<div class="capacity-row"><div class="capacity-label"><span>${escapeHTML(crew.name)}</span><strong class="${crew.color}-text">${crew.load}%</strong></div><div class="progress-track"><span class="progress-fill ${crew.color}" style="width:${Math.min(crew.load, 100)}%"></span></div><small>${crew.jobs} open jobs · ${escapeHTML(crew.next)}</small></div>`).join("")}
        <button class="panel-bottom-link" data-page="capacity">View all teams <span>→</span></button>
      </section>
    </div>
    ${tableBlock(complaintRows(complaints.slice(0, 5)), { title: "Recent complaints", extra: "All complaints", shown: 5 })}`;
}

function complaintsPage() {
  let visible = complaints;
  if (activeFilter === "At risk") visible = visible.filter((item) => item.risk >= 70);
  if (activeFilter === "Overdue") visible = visible.filter((item) => item.remaining.toLowerCase().includes("overdue"));
  if (activeFilter === "Repeat") visible = visible.filter((item) => item.repeats > 1);
  const rows = complaintRows(visible);
  return `${pageHeader("COMPLAINT MANAGEMENT", "Complaints", "Track, triage, and coordinate every civic issue.", `<button class="button button-secondary" data-action="export">↓ <span>Export</span></button><button class="button button-primary" data-action="newComplaint">＋ <span>New complaint</span></button>`)}
    <div class="metric-grid small-metric-grid">${metricCard("Total open", "128", "Across 8 categories", "blue", "▤")}${metricCard("Unassigned", "9", "Needs routing", "amber", "↗")}${metricCard("Repeat reports", "23", "Linked to existing issues", "purple", "⟳")}${metricCard("Overdue", "6", "Requires follow-up", "red", "◷")}</div>
    <div class="toolbar"><div class="filter-tabs">${["All complaints", "At risk", "Overdue", "Repeat"].map((filter) => `<button class="filter-tab ${activeFilter === filter ? "selected" : ""}" data-filter="${filter}">${filter}${filter === "At risk" ? '<span class="tab-count">18</span>' : ""}</button>`).join("")}</div><div class="toolbar-right"><button class="select-button" data-action="filterCategory">All categories <span>⌄</span></button><button class="select-button" data-action="filterWard">All wards <span>⌄</span></button><button class="button button-quiet" data-action="moreFilters">☷ <span>Filters</span></button></div></div>
    ${tableBlock(rows, { noHeader: true, shown: visible.length })}
    <div class="notice-line"><span class="notice-icon">i</span>Complaint data shown here is simulated for product demonstration.</div>`;
}

function riskPage() {
  const ranked = [...complaints].sort((a, b) => b.risk - a.risk);
  return `${pageHeader("PREDICTIVE SLA", "Prevent the breach", "See which complaints need intervention while there’s still time.", `<button class="button button-secondary" data-action="howScoring">ⓘ <span>How risk works</span></button><button class="button button-primary" data-action="export">↓ <span>Export queue</span></button>`)}
    <div class="risk-callout"><span class="callout-icon">◉</span><div><strong>Prototype risk signals</strong><p>Scores and breach probabilities on this screen use simulated data. They are not validated predictions for BMC.</p></div><button class="callout-close" data-action="dismissCallout" aria-label="Dismiss">×</button></div>
    <div class="metric-grid small-metric-grid">${metricCard("High / critical risk", "18", "14% of open complaints", "red", "◉")}${metricCard("Median warning lead", "26h", "Estimated intervention window", "blue", "◷")}${metricCard("Potentially recoverable", "11", "Based on demo actions", "green", "↗")}${metricCard("Alerts today", "12 / 16", "Ward alert budget", "amber", "♧")}</div>
    <section class="panel risk-queue-panel"><div class="panel-header"><div><h2>Prioritised intervention queue</h2><p>Ranked by risk score, urgency, and citizen impact</p></div><div class="queue-controls"><button class="select-button">All categories <span>⌄</span></button><button class="select-button">All risk levels <span>⌄</span></button></div></div>
      <div class="risk-ticket-list">${ranked.map((item) => `<article class="risk-ticket"><div class="risk-ticket-score ${riskClass(item.risk)}"><strong>${item.risk}</strong><small>RISK</small></div><div class="risk-ticket-main"><div class="risk-ticket-title"><div><button class="table-link" data-action="inspect" data-id="${item.id}">${escapeHTML(item.title)}</button><span class="ticket-ref">${item.id}</span></div>${riskBadge(item)}</div><p>${escapeHTML(item.location)} <span>·</span> ${escapeHTML(item.ward)} <span>·</span> ${escapeHTML(item.category)}</p><div class="reason-chips">${item.reasons.slice(0, 3).map((reason) => `<span><i>•</i>${escapeHTML(reason)}</span>`).join("")}</div></div><div class="risk-ticket-timing"><small>SLA ${escapeHTML(item.remaining)}</small><strong>${item.probability}%</strong><span>simulated chance</span></div><button class="button button-secondary compact-button" data-action="inspect" data-id="${item.id}">Review →</button></article>`).join("")}</div>
      <div class="table-footer"><span>Showing ${ranked.length} demo complaints in this queue</span><button class="pagination-button current-page">1</button><button class="pagination-button" data-action="toast" data-message="More simulated cases are not loaded in this prototype.">2</button><button class="pagination-button">›</button></div>
    </section>
    <div class="insight-grid"><section class="panel insight-card"><div class="insight-icon amber-bg">↗</div><div><strong>Why these tickets are at risk</strong><p>Risk combines deadline pressure, process delays, resource capacity, repeat history, and local conditions.</p></div><button class="text-button" data-action="howScoring">View methodology <span>→</span></button></section><section class="panel insight-card"><div class="insight-icon teal-bg">✓</div><div><strong>Recommended actions are suggestions</strong><p>Review the reason and the available capacity before approving a reassignment or escalation.</p></div><button class="text-button" data-page="escalations">Open actions <span>→</span></button></section></div>`;
}

function hotspotsPage() {
  return `${pageHeader("SPATIAL INTELLIGENCE", "Hotspots & repeats", "Find recurring civic issues—not just individual tickets.", `<button class="button button-secondary" data-action="dateRange">Last 90 days <span>⌄</span></button><button class="button button-primary" data-action="createWorkOrder">＋ <span>Draft work order</span></button>`)}
    <div class="metric-grid small-metric-grid">${metricCard("Active hotspots", "14", "Across 9 wards", "red", "⌖")}${metricCard("Repeat complaints", "23", "↑ 4 vs. previous period", "amber", "⟳")}${metricCard("Possible duplicates", "31", "Linked for review", "blue", "⧉")}${metricCard("Suspected false closures", "5", "Needs human review", "purple", "⚑")}</div>
    <div class="hotspot-layout"><section class="panel hotspot-map-panel"><div class="panel-header"><div><h2>Recurring issue map</h2><p>Illustrative hotspot view · simulated locations</p></div><div class="map-filters"><button class="select-button">All issue types <span>⌄</span></button><button class="icon-button map-expand" data-action="expandMap" aria-label="Expand map">⛶</button></div></div>${mapCells()}<div class="map-foot"><span><i class="legend-dot low"></i>Normal</span><span><i class="legend-dot medium"></i>Watch</span><span><i class="legend-dot high"></i>Hotspot</span><span><i class="legend-dot critical"></i>Chronic</span><span class="map-foot-note">Select a cell to inspect its demo summary</span></div></section>
      <aside class="panel hotspot-detail"><div class="detail-eyebrow"><span class="status-dot red-dot"></span> CHRONIC HOTSPOT</div><h2>Saheed Nagar · Lane 4</h2><p class="muted">Ward 12 · Drainage · Cell 8a2b…</p><div class="hotspot-score"><strong>88</strong><span>/ 100<br>Hotspot score</span><span class="trend-up">↗ 18%</span></div><div class="score-breakdown"><div><span>Recurrence</span><strong>High</strong><i style="--score:88%"></i></div><div><span>Resolution failures</span><strong>Elevated</strong><i style="--score:76%"></i></div><div><span>Severity / impact</span><strong>Medium</strong><i style="--score:62%"></i></div></div><div class="hotspot-activity"><strong>Recent timeline</strong><div><i></i><p><b>Today</b> · New drain overflow reported <small>BMC-118342</small></p></div><div><i></i><p><b>6 days ago</b> · Ticket marked resolved <small>Photo verification missing</small></p></div><div><i></i><p><b>18 days ago</b> · 2 reports linked <small>Same drainage issue</small></p></div></div><button class="button button-primary button-full" data-action="createWorkOrder">Draft preventive work order</button></aside></div>
    <div class="classification-grid"><article class="classification-card"><span class="class-icon duplicate-icon">⧉</span><div><strong>Duplicate</strong><p>Same active issue, multiple reports</p></div><b>31</b></article><article class="classification-card"><span class="class-icon repeat-icon">⟳</span><div><strong>Repeat</strong><p>Issue returned after resolution</p></div><b>23</b></article><article class="classification-card"><span class="class-icon cluster-icon">⌖</span><div><strong>Cluster event</strong><p>Many reports, one likely cause</p></div><b>3</b></article><article class="classification-card"><span class="class-icon false-icon">⚑</span><div><strong>Suspected false closure</strong><p>Flagged for human review</p></div><b>5</b></article></div>`;
}

function escalationsPage() {
  return `${pageHeader("ACTION CENTER", "Escalations", "Route each blocker to the person who can resolve it.", `<button class="button button-secondary" data-action="escalationRules">⚙ <span>Escalation rules</span></button>`)}
    <div class="metric-grid small-metric-grid">${metricCard("Awaiting your review", "7", "3 high priority", "red", "⇧")}${metricCard("Approved today", "12", "4 actions completed", "green", "✓")}${metricCard("Average response", "1.8h", "↓ 22% this month", "blue", "◷")}${metricCard("Alert budget", "6 / 10", "Zonal officer · today", "amber", "♧")}</div>
    <div class="escalation-toolbar"><div class="filter-tabs"><button class="filter-tab selected">Needs review <span class="tab-count">7</span></button><button class="filter-tab" data-action="toast" data-message="Showing all escalation states in the prototype.">All escalations</button><button class="filter-tab" data-action="toast" data-message="No completed actions are loaded in this demo view.">Completed</button></div><button class="select-button">Highest priority <span>⌄</span></button></div>
    <div class="escalation-list">${escalations.map((item, index) => `<article class="panel escalation-card ${item.priority >= 90 ? "urgent-card" : ""}" data-escalation="${item.id}"><div class="priority-column"><span class="priority-score ${item.priority >= 90 ? "priority-danger" : ""}">${item.priority}</span><small>PRIORITY</small></div><div class="escalation-body"><div class="escalation-heading"><div><span class="need-tag">${escapeHTML(item.need)}</span><span class="ticket-ref">${item.complaint}</span><h2>${escapeHTML(item.title)}</h2></div><span class="pending-label"><i></i>${escapeHTML(item.state)}</span></div><p>${escapeHTML(item.reason)}</p><div class="escalation-meta"><span>↗ ${escapeHTML(item.target)}</span><span>◷ ${escapeHTML(item.time)}</span><span>Rule-based recommendation</span></div><div class="recommendation-row"><span class="recommendation-icon">✦</span><div><small>RECOMMENDED ACTION</small><strong>${escapeHTML(item.action)}</strong></div><button class="text-button" data-action="whyEscalation" data-id="${item.id}">Why this? <span>↗</span></button></div><div class="escalation-actions"><button class="button button-primary" data-action="approve" data-id="${item.id}">✓ Approve action</button><button class="button button-secondary" data-action="editAction" data-id="${item.id}">Edit</button><button class="button button-quiet" data-action="reject" data-id="${item.id}">Decline</button><span class="audit-hint">◈ Audit logged</span></div></div></article>`).join("")}</div>`;
}

function capacityPage() {
  return `${pageHeader("OPERATIONS", "Team capacity", "Balance assignments against available skills, shifts, and effort.", `<button class="button button-secondary" data-action="schedule">This week <span>⌄</span></button><button class="button button-primary" data-action="rebalance">✦ <span>Suggest rebalancing</span></button>`)}
    <div class="metric-grid small-metric-grid">${metricCard("Active crews", "24", "Across 3 zones", "blue", "♙")}${metricCard("Above capacity", "4", "Needs workload review", "red", "⇧")}${metricCard("Available today", "7", "Across 5 skill groups", "green", "✓")}${metricCard("Open assignments", "186", "Effort-weighted estimate", "amber", "▤")}</div>
    <div class="capacity-layout"><section class="panel"><div class="panel-header"><div><h2>Crew workload</h2><p>Estimated open effort vs. available capacity</p></div><button class="select-button">All zones <span>⌄</span></button></div><div class="capacity-table"><div class="capacity-table-head"><span>CREW / SKILLS</span><span>OPEN JOBS</span><span>LOAD</span><span>NEXT AVAILABLE</span><span>STATUS</span></div>${crewData.map((crew) => `<div class="capacity-table-row"><div class="crew-name"><span class="crew-avatar ${crew.color}">✦</span><div><strong>${escapeHTML(crew.name)}</strong><small>${escapeHTML(crew.skill)}</small></div></div><span>${crew.jobs} jobs</span><div class="table-load"><div class="progress-track"><span class="progress-fill ${crew.color}" style="width:${Math.min(crew.load, 100)}%"></span></div><b class="${crew.color}-text">${crew.load}%</b></div><span>${escapeHTML(crew.next)}</span><span class="crew-status ${crew.color}">${escapeHTML(crew.state)}</span></div>`).join("")}</div></section>
      <aside class="panel rebalance-panel"><div class="recommendation-icon big-recommendation">✦</div><span class="eyebrow">SUGGESTED MOVE</span><h2>Free up Drain Crew SE-03</h2><p>Move one suitable job to a crew with capacity to reduce the chance of a delay.</p><div class="move-card"><span class="move-from">FROM<strong>Drain Crew SE-03</strong><small>9 jobs · 180% capacity</small></span><span class="move-arrow">→</span><span class="move-to">TO<strong>Drain Crew SE-07</strong><small>2 jobs · 45% capacity</small></span></div><div class="move-impact"><span>Potential risk reduction</span><strong>82 <i>→</i> 38</strong></div><button class="button button-primary button-full" data-action="approveRebalance">Review suggestion</button><small class="fine-print">Suggestion only · manager approval required</small></aside></div>
    <section class="panel workload-chart-panel"><div class="panel-header"><div><h2>Incoming workload forecast</h2><p>Illustrative open complaint volume by day</p></div><span class="simulated-inline">SIMULATED</span></div><div class="bar-chart">${[44, 58, 52, 73, 62, 88, 64].map((height, index) => `<div class="bar-column"><div class="bar-value">${[32, 41, 37, 52, 45, 63, 46][index]}</div><span class="forecast-bar ${index === 5 ? "forecast-highlight" : ""}" style="height:${height}%"></span><small>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}</small></div>`).join("")}</div></section>`;
}

function assistantPage() {
  return `${pageHeader("SAMADHAN COPILOT", "Ask your civic operations assistant", "Explore the demo data, understand risks, and find the next best action.", `<span class="assistant-status"><i></i> Demo assistant</span>`)}
    <div class="assistant-layout"><section class="panel assistant-chat"><div class="chat-header"><div class="assistant-avatar">✦</div><div><strong>Samadhan Assistant</strong><small>Answers are generated from simulated workspace data</small></div><span class="online-label"><i></i>Ready</span></div><div class="chat-messages" id="chatMessages"><div class="message assistant-message"><span class="message-avatar">✦</span><div><p>Hi Ananya! I can help you explore today’s complaint queue, risk signals, hotspots, and suggested actions.</p><small>For this prototype, responses are examples based on demo data.</small></div></div><div class="suggestion-row"><button class="prompt-chip" data-prompt="Which complaints need action today?">Which complaints need action today?</button><button class="prompt-chip" data-prompt="Why is the Lane 4 drain at risk?">Why is the Lane 4 drain at risk?</button><button class="prompt-chip" data-prompt="Show me repeat hotspots">Show me repeat hotspots</button></div></div><form class="chat-compose" id="chatForm"><button type="button" class="compose-add" data-action="toast" data-message="Attachments are not part of this frontend demo.">＋</button><input id="chatInput" autocomplete="off" placeholder="Ask about complaints, risk, or workload..." aria-label="Ask the assistant"><button class="send-button" type="submit" aria-label="Send message">↑</button></form></section>
      <aside class="assistant-side"><section class="panel assistant-info"><div class="assistant-info-icon">✳</div><span class="eyebrow">WHAT I CAN HELP WITH</span><h2>Make sense of the queue</h2><ul><li><i>✓</i>Summarise complaints at risk</li><li><i>✓</i>Explain demo risk factors</li><li><i>✓</i>Find repeat reports by area</li><li><i>✓</i>Suggest who should review an action</li></ul><div class="assistant-disclaimer">This prototype does not connect to live municipal systems. Always verify recommendations with an authorised officer.</div></section><section class="panel privacy-note"><span>◇</span><div><strong>Designed for responsible use</strong><p>Future assistant responses should be explainable, access-controlled, and based only on approved data.</p></div></section></aside></div>`;
}

function leadershipPage() {
  return `${pageHeader("CITY PERFORMANCE", "Leadership overview", "A city-level view of service outcomes, recurring issues, and intervention activity.", `<button class="button button-secondary" data-action="dateRange">Last 30 days <span>⌄</span></button><button class="button button-secondary" data-action="export">↓ <span>Export report</span></button>`)}
    <div class="leadership-banner"><div><span class="eyebrow">CITYWIDE · SIMULATED</span><h2>Service performance is trending upward</h2><p>Illustrative trend only. No live BMC data is connected.</p></div><div class="banner-stat"><strong>84.6%</strong><span>SLA compliance</span><small>↗ 3.2% vs. prior period</small></div></div>
    <div class="metric-grid">${metricCard("Complaints received", "2,486", "↗ 8.4%", "blue", "▤", "vs. previous 30 days")}${metricCard("Resolved within SLA", "84.6%", "↗ 3.2%", "green", "✓", "citywide estimate")}${metricCard("Repeat grievance rate", "11.2%", "↓ 1.4%", "amber", "⟳", "reopened or re-reported")}${metricCard("Interventions reviewed", "327", "82% approved", "purple", "⇧", "human-reviewed actions")}</div>
    <div class="dashboard-grid main-dash-grid"><section class="panel chart-panel"><div class="panel-header"><div><h2>Ward performance comparison</h2><p>Illustrative SLA compliance · past 30 days</p></div><button class="select-button">All zones <span>⌄</span></button></div><div class="ward-bars">${[["Ward 12", 86], ["Ward 9", 79], ["Ward 18", 91], ["Ward 6", 72], ["Ward 24", 83]].map(([ward, value]) => `<div class="ward-bar-row"><span>${ward}</span><div class="progress-track"><span class="progress-fill ${value < 80 ? "amber" : "teal"}" style="width:${value}%"></span></div><strong>${value}%</strong></div>`).join("")}</div><div class="chart-legend"><span><i class="legend-dot teal"></i>On / above target</span><span><i class="legend-dot amber"></i>Needs attention</span></div></section><section class="panel leadership-hotspot"><div class="panel-header"><div><h2>Priority areas</h2><p>Highest repeat burden · demo</p></div><button class="round-arrow" data-page="hotspots">→</button></div>${mapCells()}<div class="priority-area-row"><span class="legend-dot critical"></span><div><strong>Saheed Nagar · Ward 12</strong><small>Drainage · 8 repeat reports</small></div><b>88</b></div></section></div>
    <section class="panel"><div class="panel-header"><div><h2>Outcomes to monitor</h2><p>Suggested pilot measures—not claims of impact</p></div></div><div class="outcome-grid"><div><span>Warning lead time</span><strong>Measure before intervention</strong><small>Median hours between warning and SLA deadline</small></div><div><span>Repeat complaints</span><strong>Track at asset / location level</strong><small>Use a consistent repeat window by category</small></div><div><span>Fairness</span><strong>Compare wards and channels</strong><small>Review alert rates and missed-risk rates</small></div><div><span>Impact</span><strong>Compare against a baseline</strong><small>Do not count a lower score alone as a prevented breach</small></div></div></section>`;
}

function renderPage() {
  const renderers = { overview: overviewPage, complaints: complaintsPage, risk: riskPage, hotspots: hotspotsPage, escalations: escalationsPage, capacity: capacityPage, assistant: assistantPage, leadership: leadershipPage };
  document.getElementById("pageContent").innerHTML = renderers[activePage]();
  document.getElementById("pageName").textContent = pages[activePage];
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.page === activePage);
    if (button.dataset.page === activePage) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  document.title = `${pages[activePage]} — Samadhan Radar`;
  if (activePage === "assistant") bindChat();
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2800);
}

function showComplaint(id) {
  const item = complaints.find((complaint) => complaint.id === id);
  if (!item) return;
  document.getElementById("modalRoot").innerHTML = `<div class="modal-backdrop"><section class="modal complaint-modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-header"><div><span class="eyebrow">${item.id} · ${escapeHTML(item.category)}</span><h2 id="modalTitle">${escapeHTML(item.title)}</h2></div><button class="icon-button" data-action="closeModal" aria-label="Close">×</button></div><div class="modal-body"><div class="modal-location">⌖ ${escapeHTML(item.location)} <span>·</span> ${escapeHTML(item.ward)}</div><div class="modal-stat-grid"><div><small>RISK SCORE</small><strong class="${riskClass(item.risk)}-text">${item.risk} / 100</strong></div><div><small>SIMULATED BREACH CHANCE</small><strong>${item.probability}%</strong></div><div><small>SLA TIME LEFT</small><strong>${escapeHTML(item.remaining)}</strong></div></div><div class="modal-section"><h3>Why it may breach</h3><div class="reason-chips">${item.reasons.map((reason) => `<span><i>•</i>${escapeHTML(reason)}</span>`).join("")}</div></div><div class="modal-section"><h3>Suggested next step</h3><div class="suggested-action"><span class="recommendation-icon">✦</span><div><strong>${item.risk >= 70 ? "Review resource assignment" : "Monitor progress"}</strong><small>Human approval required · Demo recommendation</small></div></div></div><div class="modal-section modal-meta"><span>Assigned to <strong>${escapeHTML(item.assignee)}</strong></span><span>Open ${escapeHTML(item.age)}</span><span>${item.repeats} related reports</span></div></div><div class="modal-footer"><button class="button button-quiet" data-action="closeModal">Close</button><button class="button button-primary" data-action="reviewEscalation" data-id="${item.id}">Review suggested action →</button></div></section></div>`;
  document.querySelector(".modal-backdrop").addEventListener("click", (event) => {
    if (event.target.classList.contains("modal-backdrop")) closeModal();
  });
}

function closeModal() {
  document.getElementById("modalRoot").innerHTML = "";
}

function newComplaintModal() {
  document.getElementById("modalRoot").innerHTML = `<div class="modal-backdrop"><section class="modal new-complaint-modal" role="dialog" aria-modal="true" aria-labelledby="newComplaintTitle"><div class="modal-header"><div><span class="eyebrow">DEMO INTAKE</span><h2 id="newComplaintTitle">Log a complaint</h2></div><button class="icon-button" data-action="closeModal" aria-label="Close">×</button></div><form id="newComplaintForm" class="new-complaint-form"><label>What is the issue?<input name="title" required maxlength="90" placeholder="e.g. Blocked drain near the park"></label><div class="form-row"><label>Category<select name="category"><option>Drainage</option><option>Roads</option><option>Sanitation</option><option>Streetlights</option><option>Water supply</option></select></label><label>Ward<select name="ward"><option>Ward 12</option><option>Ward 9</option><option>Ward 18</option><option>Ward 6</option></select></label></div><label>Location<input name="location" required maxlength="100" placeholder="Street, landmark, or area"></label><div class="notice-line"><span class="notice-icon">i</span>This creates a local demo item only. Nothing is sent to a city system.</div><div class="modal-footer"><button type="button" class="button button-quiet" data-action="closeModal">Cancel</button><button type="submit" class="button button-primary">Add demo complaint</button></div></form></section></div>`;
  document.querySelector(".modal-backdrop").addEventListener("click", (event) => {
    if (event.target.classList.contains("modal-backdrop")) closeModal();
  });
}

function bindChat() {
  const form = document.getElementById("chatForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.getElementById("chatInput");
    const text = input.value.trim();
    if (!text) return;
    addChatMessage(text, "user");
    input.value = "";
    setTimeout(() => addChatMessage(getAssistantReply(text), "assistant"), 350);
  });
}

function addChatMessage(text, role) {
  const messages = document.getElementById("chatMessages");
  const message = document.createElement("div");
  message.className = `message ${role === "user" ? "user-message" : "assistant-message"}`;
  if (role === "user") {
    const bubble = document.createElement("div");
    bubble.textContent = text;
    message.appendChild(bubble);
  } else {
    const icon = document.createElement("span");
    icon.className = "message-avatar";
    icon.textContent = "✦";
    const bubble = document.createElement("div");
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    const note = document.createElement("small");
    note.textContent = "Demo response · verify before acting";
    bubble.append(paragraph, note);
    message.append(icon, bubble);
  }
  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;
}

function getAssistantReply(query) {
  const text = query.toLowerCase();
  if (text.includes("lane 4") || text.includes("drain")) return "The Lane 4 drainage complaint has a simulated risk score of 82. The demo signals are crew backlog, a rain forecast, and four related reports in 60 days. Suggested next step: review whether Drain Crew SE-07 can take the job.";
  if (text.includes("hotspot") || text.includes("repeat")) return "The demo hotspot view highlights Saheed Nagar, Ward 12, for recurring drainage reports. It shows 8 repeat reports and a simulated hotspot score of 88. This is a visual example, not a result from live location data.";
  if (text.includes("action") || text.includes("today") || text.includes("risk")) return "The highest-risk demo cases are the blocked stormwater drain in Ward 12 (93), the Lane 4 drain overflow (82), and a streetlight report near Market Square (74). Please review their reasons and available resources before acting.";
  if (text.includes("crew") || text.includes("workload") || text.includes("capacity")) return "Drain Crew SE-03 is shown at 180% capacity in the demo. Drain Crew SE-07 is shown at 45% and available. A supervisor should confirm skills, shift, and location before approving a reassignment.";
  return "I can summarise the simulated risk queue, explain a demo risk signal, identify repeat locations, or describe a suggested action. Try asking about the Lane 4 drain or team workload.";
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-page], [data-action], [data-filter], [data-prompt]");
  if (!target) return;
  if (target.dataset.page) {
    event.preventDefault();
    activePage = target.dataset.page;
    activeFilter = "All complaints";
    document.getElementById("sidebar").classList.remove("sidebar-open");
    renderPage();
    return;
  }
  if (target.dataset.filter) {
    activeFilter = target.dataset.filter;
    renderPage();
    return;
  }
  if (target.dataset.prompt) {
    const input = document.getElementById("chatInput");
    if (input) {
      input.value = target.dataset.prompt;
      document.getElementById("chatForm").requestSubmit();
    }
    return;
  }
  const id = target.dataset.id;
  switch (target.dataset.action) {
    case "inspect": showComplaint(id); break;
    case "closeModal": closeModal(); break;
    case "newComplaint": newComplaintModal(); break;
    case "approve":
      target.closest(".escalation-card").classList.add("action-complete");
      target.closest(".escalation-card").querySelector(".pending-label").innerHTML = "<i></i>Approved · demo";
      target.closest(".escalation-actions").innerHTML = `<span class="approved-confirmation">✓ Approved in this demo</span><span class="audit-hint">◈ Audit logged</span>`;
      showToast(`${id} approved in the prototype.`);
      break;
    case "reject":
      target.closest(".escalation-card").classList.add("action-complete");
      target.closest(".escalation-card").querySelector(".pending-label").innerHTML = "<i></i>Declined · demo";
      target.closest(".escalation-actions").innerHTML = `<span class="declined-confirmation">Action declined in this demo</span><span class="audit-hint">◈ Audit logged</span>`;
      showToast(`${id} declined in the prototype.`);
      break;
    case "reviewEscalation":
      closeModal();
      activePage = "escalations";
      renderPage();
      showToast("Review the matching simulated recommendation.");
      break;
    case "createWorkOrder": showToast("A draft work order would be created here. This prototype does not submit one."); break;
    case "approveRebalance": showToast("Reassignment suggestion opened for supervisor review (demo)."); break;
    case "rebalance": showToast("Capacity suggestions are simulated. No crew assignments were changed."); break;
    case "whyEscalation": showToast("Reason, resource gap, and approval path are shown on this demo recommendation."); break;
    case "howScoring": showToast("Demo score combines deadline pressure, workload, process friction, repeat history, and context."); break;
    case "dismissCallout": target.closest(".risk-callout").remove(); break;
    case "export": showToast("Export is not connected in this frontend prototype."); break;
    case "notifications": showToast("You’re all caught up in this demo."); break;
    case "mapCell": showToast("Selected illustrative hotspot cell. Location data is simulated."); break;
    case "filterCategory": case "filterWard": case "moreFilters": case "dateRange": case "schedule": case "escalationRules":
      showToast("Filter controls are visual placeholders in this prototype."); break;
    case "expandMap": showToast("Map expansion is a planned interaction."); break;
    case "editAction": showToast("Action editing is represented as a demo control."); break;
    case "toast": showToast(target.dataset.message || "This interaction is simulated."); break;
  }
});

document.addEventListener("submit", (event) => {
  if (event.target.id !== "newComplaintForm") return;
  event.preventDefault();
  const formData = new FormData(event.target);
  const title = String(formData.get("title") || "").trim();
  const location = String(formData.get("location") || "").trim();
  if (!title || !location) return;
  const id = `DEMO-${String(Date.now()).slice(-6)}`;
  complaints.unshift({
    id,
    title,
    category: String(formData.get("category")),
    ward: String(formData.get("ward")),
    location,
    age: "Just now",
    remaining: "72h",
    risk: 24,
    probability: 28,
    severity: "Low",
    status: "Received",
    reasons: ["New demo complaint", "Awaiting triage"],
    assignee: "Unassigned",
    repeats: 1
  });
  closeModal();
  activePage = "complaints";
  renderPage();
  showToast(`${id} added locally as a demo complaint.`);
});

document.getElementById("globalSearch").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();
  if (activePage !== "complaints") return;
  let filtered = complaints;
  if (activeFilter === "At risk") filtered = filtered.filter((item) => item.risk >= 70);
  if (activeFilter === "Overdue") filtered = filtered.filter((item) => item.remaining.toLowerCase().includes("overdue"));
  if (activeFilter === "Repeat") filtered = filtered.filter((item) => item.repeats > 1);
  if (query) filtered = filtered.filter((item) => [item.id, item.title, item.category, item.ward, item.location].some((value) => value.toLowerCase().includes(query)));
  const body = document.querySelector(".data-table tbody");
  if (body) body.innerHTML = complaintRows(filtered);
  const footer = document.querySelector(".table-footer > span");
  if (footer) footer.textContent = `Showing ${filtered.length} of 128 simulated complaints`;
});

document.getElementById("globalSearch").addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    event.target.focus();
  }
  if (event.key === "Enter") {
    activePage = "complaints";
    renderPage();
    event.target.dispatchEvent(new Event("input", { bubbles: true }));
  }
});

document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("sidebar-open"));
renderPage();
