const STORAGE_KEY = "rapha-mineops-ai-projects";

const seedProjects = [
  {
    id: "iron-valley",
    name: "Iron Valley Pit 4",
    type: "Open pit",
    location: "Bellary, India",
    progress: 68,
    budget: 124,
    risk: "Medium",
    health: 78,
    milestone: "Haul road widening",
    delayDays: 6,
    ore: "2.4 Mt",
    safety: 91,
    recommendation: "Move two graders to the eastern haul road this week and resequence blast prep after the slope radar inspection.",
    tasks: [
      "Confirm pit wall radar calibration",
      "Resequence drilling crew for bench 12",
      "Approve crusher feed blending plan"
    ],
    permits: [
      { name: "Water draw approval", due: "12 May", status: "On track" },
      { name: "Magazine renewal", due: "21 May", status: "Attention" }
    ],
    equipment: [
      { name: "EX-410 Excavator", status: "Ready", utilization: 84 },
      { name: "HD-22 Haul Truck", status: "Service due", utilization: 73 }
    ]
  },
  {
    id: "copper-deep",
    name: "Copper Deep Decline",
    type: "Underground",
    location: "Rajasthan, India",
    progress: 42,
    budget: 89,
    risk: "High",
    health: 61,
    milestone: "Ventilation raise breakthrough",
    delayDays: 18,
    ore: "0.9 Mt",
    safety: 82,
    recommendation: "Escalate ventilation contractor availability and freeze noncritical development headings until fan commissioning is recovered.",
    tasks: [
      "Review ventilation fan commissioning",
      "Run geotech check on decline chainage 820",
      "Reforecast labor demand for night shift"
    ],
    permits: [
      { name: "Explosives transport pass", due: "8 May", status: "Critical" },
      { name: "Underground rescue audit", due: "27 May", status: "Attention" }
    ],
    equipment: [
      { name: "Jumbo Drill JD-7", status: "Ready", utilization: 79 },
      { name: "Loader LH-9", status: "Down", utilization: 52 }
    ]
  },
  {
    id: "lithium-plant",
    name: "Lithium Plant Module B",
    type: "Processing plant",
    location: "Western Australia",
    progress: 76,
    budget: 210,
    risk: "Low",
    health: 88,
    milestone: "Dense media circuit handover",
    delayDays: 2,
    ore: "1.7 Mt",
    safety: 95,
    recommendation: "Keep commissioning team focused on instrumentation punch items and release civil crew to tailings line early.",
    tasks: [
      "Close DMS instrumentation punch list",
      "Validate reagent storage inspection",
      "Prepare handover pack for operations"
    ],
    permits: [
      { name: "Tailings line consent", due: "18 May", status: "On track" },
      { name: "Plant occupancy certificate", due: "30 May", status: "On track" }
    ],
    equipment: [
      { name: "Crusher C-12", status: "Ready", utilization: 88 },
      { name: "DMS Pump P-4", status: "Ready", utilization: 67 }
    ]
  }
];

const elements = {
  projectList: document.getElementById("projectList"),
  riskFilter: document.getElementById("riskFilter"),
  selectedProjectName: document.getElementById("selectedProjectName"),
  riskBadge: document.getElementById("riskBadge"),
  nextMilestone: document.getElementById("nextMilestone"),
  delayForecast: document.getElementById("delayForecast"),
  oreMovement: document.getElementById("oreMovement"),
  safetyIndex: document.getElementById("safetyIndex"),
  aiRecommendation: document.getElementById("aiRecommendation"),
  taskList: document.getElementById("taskList"),
  permitList: document.getElementById("permitList"),
  equipmentList: document.getElementById("equipmentList"),
  portfolioHealth: document.getElementById("portfolioHealth"),
  healthMeter: document.getElementById("healthMeter"),
  onTrackCount: document.getElementById("onTrackCount"),
  riskSummary: document.getElementById("riskSummary"),
  budgetExposure: document.getElementById("budgetExposure"),
  permitCount: document.getElementById("permitCount"),
  projectForm: document.getElementById("projectForm"),
  formMessage: document.getElementById("formMessage"),
  simulateSync: document.getElementById("simulateSync"),
  exportBrief: document.getElementById("exportBrief")
};

const state = {
  projects: loadProjects(),
  selectedId: null
};

init();

function init() {
  state.selectedId = state.projects[0]?.id || null;
  elements.riskFilter.addEventListener("change", renderProjects);
  elements.projectForm.addEventListener("submit", handleProjectSubmit);
  elements.projectForm.addEventListener("reset", handleReset);
  elements.simulateSync.addEventListener("click", runAiSync);
  elements.exportBrief.addEventListener("click", exportBrief);
  renderAll();
}

function renderAll() {
  renderProjects();
  renderSelectedProject();
  renderPortfolioStats();
}

function renderProjects() {
  const risk = elements.riskFilter.value;
  const visibleProjects = state.projects.filter((project) => risk === "all" || project.risk === risk);

  if (!visibleProjects.length) {
    elements.projectList.innerHTML = `<div class="empty-state">No projects match this risk filter.</div>`;
    return;
  }

  elements.projectList.innerHTML = visibleProjects.map((project) => `
    <article class="project-card ${project.id === state.selectedId ? "is-selected" : ""}">
      <button type="button" data-project-id="${project.id}" aria-label="Open ${project.name}">
        <span class="project-topline">
          <span class="risk-dot risk-${project.risk.toLowerCase()}"></span>
          <span>${project.type}</span>
        </span>
        <strong>${project.name}</strong>
        <span>${project.location}</span>
        <span class="progress-row">
          <span class="progress-track"><span style="width: ${project.progress}%"></span></span>
          <span>${project.progress}%</span>
        </span>
      </button>
    </article>
  `).join("");

  elements.projectList.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedId = button.dataset.projectId;
      renderAll();
    });
  });
}

function renderSelectedProject() {
  const project = getSelectedProject();
  if (!project) {
    return;
  }

  elements.selectedProjectName.textContent = project.name;
  elements.riskBadge.textContent = `${project.risk} risk`;
  elements.riskBadge.className = `risk-badge risk-label-${project.risk.toLowerCase()}`;
  elements.nextMilestone.textContent = project.milestone;
  elements.delayForecast.textContent = `${project.delayDays} days`;
  elements.oreMovement.textContent = project.ore;
  elements.safetyIndex.textContent = `${project.safety}/100`;
  elements.aiRecommendation.textContent = project.recommendation;

  elements.taskList.innerHTML = project.tasks.map((task, index) => `
    <label class="check-row">
      <input type="checkbox" ${index === 0 ? "checked" : ""}>
      <span>${task}</span>
    </label>
  `).join("");

  elements.permitList.innerHTML = project.permits.map((permit) => `
    <article class="watch-row">
      <span>
        <strong>${permit.name}</strong>
        <small>Due ${permit.due}</small>
      </span>
      <em class="${statusClass(permit.status)}">${permit.status}</em>
    </article>
  `).join("");

  elements.equipmentList.innerHTML = project.equipment.map((asset) => `
    <article class="watch-row">
      <span>
        <strong>${asset.name}</strong>
        <small>${asset.utilization}% utilization</small>
      </span>
      <em class="${statusClass(asset.status)}">${asset.status}</em>
    </article>
  `).join("");
}

function renderPortfolioStats() {
  const total = state.projects.length || 1;
  const health = Math.round(state.projects.reduce((sum, project) => sum + project.health, 0) / total);
  const onTrack = state.projects.filter((project) => project.risk !== "High").length;
  const exposure = state.projects
    .filter((project) => project.risk !== "Low")
    .reduce((sum, project) => sum + project.budget, 0);
  const criticalPermits = state.projects.flatMap((project) => project.permits).filter((permit) => permit.status !== "On track").length;

  elements.portfolioHealth.textContent = `${health}%`;
  elements.healthMeter.style.width = `${health}%`;
  elements.onTrackCount.textContent = `${onTrack}/${state.projects.length}`;
  elements.riskSummary.textContent = `${state.projects.length - onTrack} project needs executive attention.`;
  elements.budgetExposure.textContent = `$${exposure}M`;
  elements.permitCount.textContent = String(criticalPermits);
}

function handleProjectSubmit(event) {
  event.preventDefault();
  const form = new FormData(elements.projectForm);
  const projectName = String(form.get("projectName") || "").trim();
  const location = String(form.get("location") || "").trim();

  if (!projectName || !location) {
    showMessage("Add a project name and location before generating the AI scenario.", "error");
    return;
  }

  const progress = Number(form.get("progress"));
  const budget = Number(form.get("budget"));
  const permitPressure = String(form.get("permitPressure"));
  const risk = inferRisk(progress, budget, permitPressure);
  const delayDays = risk === "High" ? 15 : risk === "Medium" ? 7 : 2;
  const health = Math.max(48, Math.min(94, progress + (risk === "Low" ? 14 : risk === "Medium" ? 4 : -8)));
  const id = slugify(`${projectName}-${Date.now()}`);

  const newProject = {
    id,
    name: projectName,
    type: String(form.get("mineType")),
    location,
    progress,
    budget,
    risk,
    health,
    milestone: chooseMilestone(String(form.get("mineType"))),
    delayDays,
    ore: `${(Math.max(0.6, budget / 60)).toFixed(1)} Mt`,
    safety: risk === "High" ? 79 : risk === "Medium" ? 87 : 94,
    recommendation: buildRecommendation(risk, permitPressure, String(form.get("fieldNote") || "")),
    tasks: buildTasks(risk, String(form.get("mineType"))),
    permits: [
      { name: "Environmental compliance review", due: "14 May", status: permitPressure === "High" ? "Critical" : "Attention" },
      { name: "Land access clearance", due: "29 May", status: permitPressure === "Low" ? "On track" : "Attention" }
    ],
    equipment: [
      { name: "Primary fleet", status: risk === "High" ? "Service due" : "Ready", utilization: Math.min(91, progress + 18) },
      { name: "Survey drone unit", status: "Ready", utilization: 64 }
    ]
  };

  state.projects.unshift(newProject);
  state.selectedId = id;
  saveProjects();
  renderAll();
  showMessage("AI project generated and added to the portfolio.", "success");
}

function runAiSync() {
  state.projects = state.projects.map((project) => {
    const improvedHealth = Math.min(96, project.health + (project.risk === "High" ? 3 : 1));
    const reducedDelay = Math.max(0, project.delayDays - 1);
    return { ...project, health: improvedHealth, delayDays: reducedDelay };
  });
  saveProjects();
  renderAll();
  showMessage("AI sync complete: forecasts refreshed and delay exposure reduced.", "success");
}

function exportBrief() {
  const project = getSelectedProject();
  const lines = [
    `Rapha MineOps AI brief: ${project.name}`,
    `Location: ${project.location}`,
    `Risk: ${project.risk}`,
    `Health: ${project.health}%`,
    `Next milestone: ${project.milestone}`,
    `AI recommendation: ${project.recommendation}`
  ];
  window.alert(lines.join("\n"));
}

function handleReset() {
  window.setTimeout(() => showMessage("", ""), 0);
}

function loadProjects() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) && parsed.length ? parsed : seedProjects;
  } catch (error) {
    return seedProjects;
  }
}

function saveProjects() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.projects));
}

function getSelectedProject() {
  return state.projects.find((project) => project.id === state.selectedId) || state.projects[0];
}

function inferRisk(progress, budget, permitPressure) {
  if (permitPressure === "High" || progress < 35 || budget < 20) {
    return "High";
  }

  if (permitPressure === "Medium" || progress < 65 || budget < 55) {
    return "Medium";
  }

  return "Low";
}

function chooseMilestone(type) {
  const milestones = {
    "Open pit": "Pit access and haul route handover",
    "Underground": "Ventilation and decline readiness",
    "Processing plant": "Commissioning punch list closure",
    "Exploration": "Resource model update"
  };
  return milestones[type] || "Integrated project review";
}

function buildRecommendation(risk, permitPressure, note) {
  if (risk === "High") {
    return `Escalate the constraint register today, assign an owner for permits, and run a 72-hour recovery plan${note ? " using the latest field note." : "."}`;
  }

  if (permitPressure === "Medium") {
    return "Pull the permit milestones into the weekly control meeting and protect the critical path crews from standby time.";
  }

  return "Maintain the current sequence, release surplus equipment early, and prepare the next gate review pack.";
}

function buildTasks(risk, type) {
  const base = {
    "Open pit": ["Validate drill and blast sequence", "Check haul road availability", "Review pit dewatering plan"],
    "Underground": ["Audit ventilation readiness", "Update ground support plan", "Confirm emergency response coverage"],
    "Processing plant": ["Close commissioning punch items", "Validate spares availability", "Check handover documentation"],
    "Exploration": ["Update assay turnaround tracker", "Review access permits", "Prepare resource model inputs"]
  }[type] || ["Review schedule baseline", "Validate cost forecast", "Confirm contractor readiness"];

  return risk === "High" ? ["Open executive risk review", ...base.slice(0, 2)] : base;
}

function statusClass(status) {
  return `status-${slugify(status)}`;
}

function showMessage(message, type) {
  elements.formMessage.textContent = message;
  elements.formMessage.className = `form-message ${type ? `is-${type}` : ""}`;
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
