(function initializeMyHomeDashboard(windowObject) {
  const quickActions = [
    {
      title: "Start New Estimate",
      description: "Begin a fresh project estimate with guided planning steps.",
      href: "calculator.html?calculator=bathroom-remodel",
      variant: "primary",
    },
    {
      title: "Open Calculators",
      description: "Launch the right estimator for your next project.",
      href: "all-calculators.html",
      variant: "secondary",
    },
    {
      title: "Review Recent Projects",
      description: "Jump to your latest saved project details.",
      href: "#recent-projects-section",
      variant: "secondary",
    },
  ];

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCurrency(value) {
    const numericValue = Number(value || 0);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(Number.isNaN(numericValue) ? 0 : numericValue);
  }

  function resolveDashboardStorage() {
    const namespace = windowObject.HomeEstimateIQ || {};
    const storageService = namespace.services?.dashboardStorage;

    if (storageService && typeof storageService.loadAll === "function") {
      return storageService;
    }

    return {
      loadAll() {
        try {
          const raw = windowObject.localStorage.getItem("heq_dashboard_estimates");
          return raw ? JSON.parse(raw) : [];
        } catch (error) {
          console.warn("Failed to load saved estimates", error);
          return [];
        }
      },
    };
  }

  function resolveProjectsRepository() {
    const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});

    if (typeof namespace.resolveProjectsRepository === "function") {
      return namespace.resolveProjectsRepository();
    }

    return {
      async loadProjects() {
        try {
          const raw = windowObject.localStorage.getItem("heq_saved_projects");
          const parsed = raw ? JSON.parse(raw) : [];
          return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
          console.warn("Failed to load saved projects", error);
          return [];
        }
      },
    };
  }

  function renderQuickActions() {
    const container = document.getElementById("quick-actions-grid");
    if (!container) {
      return;
    }

    container.innerHTML = quickActions
      .map((action) => {
        const badge = action.badge ? `<span class="coming-soon-badge">${escapeHtml(action.badge)}</span>` : "";
        const buttonClass = action.variant === "primary" ? "btn btn-primary" : "btn btn-secondary";
        const disabledAttrs = action.disabled ? 'aria-disabled="true" tabindex="-1"' : "";
        const href = action.disabled ? "javascript:void(0)" : action.href;

        return `
          <article class="quick-action-card${action.disabled ? " is-disabled" : ""}">
            <div class="quick-action-card__header">
              <h4>${escapeHtml(action.title)}</h4>
              ${badge}
            </div>
            <p>${escapeHtml(action.description)}</p>
            <a class="${buttonClass}" href="${escapeHtml(href)}" ${disabledAttrs}>${escapeHtml(action.title)}</a>
          </article>
        `;
      })
      .join("");
  }

  function renderRecentProjects(projects) {
    const projectsGrid = document.getElementById("recent-projects-grid");
    const emptyState = document.getElementById("recent-projects-empty");

    if (!projectsGrid || !emptyState) {
      return;
    }

    if (!projects.length) {
      projectsGrid.innerHTML = "";
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    projectsGrid.innerHTML = projects
      .slice(0, 6)
      .map((project) => {
        const projectId = project.id ? String(project.id) : "";
        const detailsHref = projectId ? `project-details.html?projectId=${encodeURIComponent(projectId)}` : "project-details.html";
        const hasNumericTotal = Number.isFinite(Number(project.estimateTotal));
        const totalLabel = hasNumericTotal ? formatCurrency(Number(project.estimateTotal)) : (project.estimateTotal || "N/A");
        const calculatorTypeLabel = project.calculatorType || project.projectType || "Home project";
        const createdAt = project.savedAt || project.dateCreated || Date.now();
        const projectName = project.projectName || "Untitled Project";

        return `
          <article class="recent-project-card is-clickable" data-project-href="${escapeHtml(detailsHref)}" tabindex="0" role="link" aria-label="Open ${escapeHtml(projectName)} details">
            <div class="recent-project-card__top">
              <h4>${escapeHtml(projectName)}</h4>
              <span>${escapeHtml(new Date(createdAt).toLocaleDateString("en-US"))}</span>
            </div>
            <p>${escapeHtml(calculatorTypeLabel)}</p>
            <div class="recent-project-card__meta">
              <span>${escapeHtml(totalLabel)}</span>
              <span>${escapeHtml(project.emailAddress || "")}</span>
            </div>
            <a class="btn btn-secondary" href="${escapeHtml(detailsHref)}">View Details</a>
          </article>
        `;
      })
      .join("");
  }

  function bindRecentProjectCardNavigation() {
    const projectsGrid = document.getElementById("recent-projects-grid");
    if (!projectsGrid || projectsGrid.dataset.navigationBound === "true") {
      return;
    }

    projectsGrid.dataset.navigationBound = "true";

    projectsGrid.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) {
        return;
      }

      if (target.closest("a, button, input, select, textarea, label")) {
        return;
      }

      const card = target.closest(".recent-project-card[data-project-href]");
      if (!(card instanceof HTMLElement)) {
        return;
      }

      const href = card.dataset.projectHref;
      if (href) {
        windowObject.location.href = href;
      }
    });

    projectsGrid.addEventListener("keydown", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) {
        return;
      }

      if (event.key !== "Enter" && event.key !== " ") {
        return;
      }

      const card = target.closest(".recent-project-card[data-project-href]");
      if (!(card instanceof HTMLElement)) {
        return;
      }

      const href = card.dataset.projectHref;
      if (href) {
        event.preventDefault();
        windowObject.location.href = href;
      }
    });
  }

  function renderHeroStats({ projects, estimates }) {
    const projectCount = document.getElementById("hero-project-count");
    const estimateCount = document.getElementById("hero-estimate-count");

    if (projectCount) {
      projectCount.textContent = String(projects.length);
    }

    if (estimateCount) {
      estimateCount.textContent = String(estimates.length);
    }
  }

  async function initialize() {
    bindRecentProjectCardNavigation();
    renderQuickActions();

    const [projects, estimates] = await Promise.all([
      resolveProjectsRepository().loadProjects(),
      Promise.resolve(resolveDashboardStorage().loadAll()),
    ]);

    renderRecentProjects(Array.isArray(projects) ? projects : []);
    renderHeroStats({
      projects: Array.isArray(projects) ? projects : [],
      estimates: Array.isArray(estimates) ? estimates : [],
    });
  }

  windowObject.addEventListener("DOMContentLoaded", initialize);
})(window);
