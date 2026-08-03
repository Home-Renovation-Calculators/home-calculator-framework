(function initializeProjectDetailsPage(windowObject) {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function parseCurrency(value) {
    if (typeof value !== "string") {
      return Number.isFinite(Number(value)) ? Number(value) : null;
    }

    const cleaned = value.replace(/[^\d.-]/g, "");
    const numeric = Number(cleaned);
    return Number.isFinite(numeric) ? numeric : null;
  }

  function parseEstimateRange(rangeText) {
    if (!rangeText || typeof rangeText !== "string") {
      return { low: null, high: null };
    }

    const matches = rangeText.match(/\$?[\d,]+(?:\.\d+)?/g) || [];
    const numbers = matches
      .map((match) => parseCurrency(match))
      .filter((value) => Number.isFinite(value));

    if (numbers.length >= 2) {
      return { low: numbers[0], high: numbers[1] };
    }

    return { low: null, high: null };
  }

  function formatCurrency(value) {
    const numericValue = Number(value || 0);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(Number.isNaN(numericValue) ? 0 : numericValue);
  }

  function formatDate(value) {
    if (!value) {
      return "-";
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return "-";
    }

    return parsed.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function toHeadline(textValue) {
    const safeValue = String(textValue || "Home Project").replace(/[-_]/g, " ").trim();
    if (!safeValue) {
      return "Home Project";
    }

    return safeValue
      .split(/\s+/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(" ");
  }

  function getStatusLabel(project) {
    return project.status || "Saved";
  }

  function getStatusClass(statusLabel) {
    const normalized = String(statusLabel || "").trim().toLowerCase();

    if (normalized.includes("completed")) {
      return "is-completed";
    }

    if (normalized.includes("in progress")) {
      return "is-in-progress";
    }

    return "is-saved";
  }

  function getEstimateSummary(project) {
    const values = project.estimateValues || {};
    const explicitLow = parseCurrency(values.low);
    const explicitAverage = parseCurrency(values.average ?? values.total);
    const explicitHigh = parseCurrency(values.high);

    if (Number.isFinite(explicitLow) && Number.isFinite(explicitAverage) && Number.isFinite(explicitHigh)) {
      return {
        low: explicitLow,
        average: explicitAverage,
        high: explicitHigh,
      };
    }

    const average = parseCurrency(project.estimateTotal);
    const parsedRange = parseEstimateRange(project.estimateRange);

    let low = parsedRange.low;
    let high = parsedRange.high;
    let averageValue = average;

    if (!Number.isFinite(averageValue) && Number.isFinite(low) && Number.isFinite(high)) {
      averageValue = Math.round((low + high) / 2);
    }

    if (!Number.isFinite(low) && Number.isFinite(averageValue)) {
      low = Math.round(averageValue * 0.85);
    }

    if (!Number.isFinite(high) && Number.isFinite(averageValue)) {
      high = Math.round(averageValue * 1.15);
    }

    return {
      low: Number.isFinite(low) ? low : 0,
      average: Number.isFinite(averageValue) ? averageValue : 0,
      high: Number.isFinite(high) ? high : 0,
    };
  }

  function getCostBreakdown(project) {
    if (Array.isArray(project.costBreakdown) && project.costBreakdown.length) {
      return project.costBreakdown.map((item) => {
        const numericValue = parseCurrency(item.value);
        const displayValue = item.displayValue
          || (Number.isFinite(numericValue) ? formatCurrency(numericValue) : String(item.value || "-"));

        return {
          label: String(item.label || "Item"),
          value: String(displayValue),
        };
      });
    }

    if (Array.isArray(project.estimateBreakdown) && project.estimateBreakdown.length) {
      return project.estimateBreakdown.map((item) => ({
        label: String(item.label || "Item"),
        value: String(item.value || "-"),
      }));
    }

    return [];
  }

  function getQuoteAnalysisService() {
    return windowObject.HomeEstimateIQ?.services?.contractorQuoteAnalysis || {
      analyzeQuote(amount, estimateSummary) {
        const quoteAmount = Number(amount || 0);
        const average = Number(estimateSummary?.average || 0);
        const low = Number(estimateSummary?.low || 0);
        const high = Number(estimateSummary?.high || 0);
        const differenceFromAverage = Math.round(quoteAmount - average);

        if (quoteAmount < low) {
          return {
            statusLabel: "Below Expected Range",
            statusClass: "quote-status-below",
            differenceFromAverage,
            recommendation: "This quote is significantly lower than expected. Verify that all required work is included.",
          };
        }

        if (quoteAmount <= high) {
          return {
            statusLabel: "Within Expected Range",
            statusClass: "quote-status-within",
            differenceFromAverage,
            recommendation: "This quote falls within the expected range.",
          };
        }

        if (quoteAmount <= Math.round(high * 1.15)) {
          return {
            statusLabel: "Slightly Above Expected Range",
            statusClass: "quote-status-slightly-above",
            differenceFromAverage,
            recommendation: "This quote is slightly above expected. Review scope details and negotiate line items.",
          };
        }

        return {
          statusLabel: "Significantly Above Expected Range",
          statusClass: "quote-status-significantly-above",
          differenceFromAverage,
          recommendation: "This quote is considerably higher than expected. Consider requesting additional quotes.",
        };
      },
      formatCurrency,
      formatDifference(value) {
        const numericValue = Number(value || 0);
        return `${numericValue > 0 ? "+" : ""}${formatCurrency(numericValue)}`;
      },
    };
  }

  function renderProjectQuotes(project, estimateSummary) {
    const tableBody = document.getElementById("project-quote-table-body");
    const recommendation = document.getElementById("project-quote-recommendation");
    const analysisService = getQuoteAnalysisService();
    const quotes = Array.isArray(project.contractorQuotes) ? project.contractorQuotes : [];

    if (!tableBody || !recommendation) {
      return;
    }

    if (!quotes.length) {
      tableBody.innerHTML = '<tr><td colspan="5" class="quote-table-empty">No contractor quotes saved for this project yet.</td></tr>';
      recommendation.textContent = "Add a quote to generate a recommendation.";
      return;
    }

    tableBody.innerHTML = quotes
      .map((quote) => {
        const computed = analysisService.analyzeQuote(quote.quoteAmount, estimateSummary);
        const statusLabel = quote.statusLabel || computed.statusLabel;
        const statusClass = quote.statusClass || computed.statusClass;
        const difference = Number.isFinite(Number(quote.differenceFromAverage))
          ? Number(quote.differenceFromAverage)
          : computed.differenceFromAverage;

        return `
          <tr>
            <td>${escapeHtml(quote.contractorName || "-")}</td>
            <td>${escapeHtml(analysisService.formatCurrency(quote.quoteAmount || 0))}</td>
            <td>${escapeHtml(analysisService.formatDifference(difference))}</td>
            <td><span class="status-badge ${escapeHtml(statusClass)}">${escapeHtml(statusLabel)}</span></td>
            <td>${escapeHtml(quote.notes || "-")}${quote.dateReceived ? `<div class="quote-received-date">${escapeHtml(quote.dateReceived)}</div>` : ""}</td>
          </tr>
        `;
      })
      .join("");

    const topQuote = quotes[0];
    const topComputed = analysisService.analyzeQuote(topQuote.quoteAmount, estimateSummary);
    recommendation.textContent = topQuote.recommendation || topComputed.recommendation;
  }

  function setupProjectQuoteForm(project, repository, estimateSummary) {
    const form = document.getElementById("project-quote-form");
    const contractorNameInput = document.getElementById("project-contractor-name");
    const quoteAmountInput = document.getElementById("project-quote-amount");
    const quoteDateInput = document.getElementById("project-quote-date");
    const quoteNotesInput = document.getElementById("project-quote-notes");
    const analysisService = getQuoteAnalysisService();

    if (!form || !contractorNameInput || !quoteAmountInput || !quoteDateInput || !quoteNotesInput) {
      return;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const contractorName = contractorNameInput.value.trim();
      const quoteAmount = Number(quoteAmountInput.value || 0);
      const notes = quoteNotesInput.value.trim();
      const dateReceived = quoteDateInput.value || "";

      if (!contractorName) {
        contractorNameInput.focus();
        return;
      }

      if (!Number.isFinite(quoteAmount) || quoteAmount <= 0) {
        quoteAmountInput.focus();
        return;
      }

      const analysis = analysisService.analyzeQuote(quoteAmount, estimateSummary);
      const quote = {
        id: `quote-${Date.now()}`,
        contractorName,
        quoteAmount,
        notes,
        dateReceived,
        statusLabel: analysis.statusLabel,
        statusClass: analysis.statusClass,
        differenceFromAverage: analysis.differenceFromAverage,
        recommendation: analysis.recommendation,
      };

      const nextQuotes = [quote, ...(Array.isArray(project.contractorQuotes) ? project.contractorQuotes : [])].slice(0, 20);

      if (typeof repository.updateProjectById === "function") {
        const updatedProject = await repository.updateProjectById(project.id, (currentProject) => ({
          ...currentProject,
          contractorQuotes: nextQuotes,
        }));

        if (updatedProject) {
          project.contractorQuotes = updatedProject.contractorQuotes;
        }
      } else {
        project.contractorQuotes = nextQuotes;
      }

      renderProjectQuotes(project, estimateSummary);
      contractorNameInput.value = "";
      quoteAmountInput.value = "";
      quoteDateInput.value = "";
      quoteNotesInput.value = "";
    });
  }

  function renderCostBreakdown(project) {
    const container = document.getElementById("project-cost-breakdown");
    if (!container) {
      return;
    }

    const rows = getCostBreakdown(project);
    if (!rows.length) {
      container.innerHTML = `
        <div class="breakdown-row">
          <span>No cost breakdown saved yet.</span>
          <span>-</span>
        </div>
      `;
      return;
    }

    container.innerHTML = rows
      .map((row) => `
        <div class="breakdown-row">
          <span>${escapeHtml(row.label)}</span>
          <span>${escapeHtml(row.value)}</span>
        </div>
      `)
      .join("");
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
      async getProjectById(projectId) {
        const projects = await this.loadProjects();
        return projects.find((project) => project.id === projectId) || null;
      },
      async updateProjectById(projectId, updater) {
        const projects = await this.loadProjects();
        let updatedProject = null;
        const nextProjects = projects.map((project) => {
          if (project.id !== projectId) {
            return project;
          }

          const candidate = typeof updater === "function" ? updater(project) : { ...project, ...updater };
          updatedProject = { ...project, ...candidate };
          return updatedProject;
        });

        if (updatedProject) {
          windowObject.localStorage.setItem("heq_saved_projects", JSON.stringify(nextProjects));
        }

        return updatedProject;
      },
      async deleteProjectById(projectId) {
        const projects = await this.loadProjects();
        const nextProjects = projects.filter((project) => project.id !== projectId);
        const deleted = nextProjects.length !== projects.length;
        if (deleted) {
          windowObject.localStorage.setItem("heq_saved_projects", JSON.stringify(nextProjects));
        }
        return deleted;
      },
    };
  }

  async function findProject(repository, projectId) {
    if (projectId && typeof repository.getProjectById === "function") {
      const byId = await repository.getProjectById(projectId);
      if (byId) {
        return byId;
      }
    }

    const projects = await repository.loadProjects();
    if (!Array.isArray(projects) || !projects.length) {
      return null;
    }

    return projects[0];
  }

  function renderProject(project) {
    const hero = document.getElementById("project-hero");
    const content = document.getElementById("project-content");
    const actions = document.getElementById("project-actions");
    const emptyState = document.getElementById("project-empty-state");

    if (!hero || !content || !actions || !emptyState) {
      return;
    }

    const statusLabel = getStatusLabel(project);
    const statusClass = getStatusClass(statusLabel);
    const estimateSummary = getEstimateSummary(project);

    const projectName = document.getElementById("project-name");
    const projectType = document.getElementById("project-type");
    const projectStatus = document.getElementById("project-status");
    const projectDateCreated = document.getElementById("project-date-created");
    const estimateLow = document.getElementById("estimate-low");
    const estimateAverage = document.getElementById("estimate-average");
    const estimateHigh = document.getElementById("estimate-high");
    const projectNotes = document.getElementById("project-notes");
    const editEstimateAction = document.getElementById("edit-estimate-action");

    if (!projectName || !projectType || !projectStatus || !projectDateCreated || !estimateLow || !estimateAverage || !estimateHigh || !projectNotes || !editEstimateAction) {
      return;
    }

    projectName.textContent = project.projectName || "Untitled Project";
    projectType.textContent = toHeadline(project.calculatorType || project.projectType || project.calculatorId || "Home Project");
    projectStatus.textContent = statusLabel;
    projectStatus.className = `project-status-badge ${statusClass}`;
    projectDateCreated.textContent = formatDate(project.savedAt || project.dateCreated);

    estimateLow.textContent = formatCurrency(estimateSummary.low);
    estimateAverage.textContent = formatCurrency(estimateSummary.average);
    estimateHigh.textContent = formatCurrency(estimateSummary.high);

    renderCostBreakdown(project);

    projectNotes.innerHTML = escapeHtml(project.userNotes || project.notes || "No notes saved for this project yet.");

    const calculatorId = project.calculatorId || "";
    editEstimateAction.href = calculatorId
      ? `calculator.html?calculator=${encodeURIComponent(calculatorId)}`
      : "all-calculators.html";

    renderProjectQuotes(project, estimateSummary);

    hero.hidden = false;
    content.hidden = false;
    actions.hidden = false;
    emptyState.hidden = true;
  }

  function renderMissingProjectState() {
    const hero = document.getElementById("project-hero");
    const content = document.getElementById("project-content");
    const actions = document.getElementById("project-actions");
    const emptyState = document.getElementById("project-empty-state");

    if (!hero || !content || !actions || !emptyState) {
      return;
    }

    hero.hidden = true;
    content.hidden = true;
    actions.hidden = true;
    emptyState.hidden = false;
  }

  function setupActions(project, repository) {
    const downloadPdfButton = document.getElementById("download-pdf-action");
    const printButton = document.getElementById("print-action");
    const deleteButton = document.getElementById("delete-project-action");

    if (downloadPdfButton) {
      downloadPdfButton.addEventListener("click", () => {
        const pdfService = windowObject.HomeEstimateIQ?.services?.pdfGeneration;
        if (pdfService && typeof pdfService.generateCurrentView === "function") {
          pdfService.generateCurrentView();
          return;
        }
        windowObject.print();
      });
    }

    if (printButton) {
      printButton.addEventListener("click", () => {
        windowObject.print();
      });
    }

    if (deleteButton) {
      deleteButton.addEventListener("click", async () => {
        if (!project?.id) {
          return;
        }

        const confirmed = windowObject.confirm("Delete this project? This action cannot be undone.");
        if (!confirmed) {
          return;
        }

        try {
          await repository.deleteProjectById(project.id);
          windowObject.location.href = "dashboard.html";
        } catch (error) {
          console.error("Unable to delete project", error);
          windowObject.alert("Unable to delete this project right now. Please try again.");
        }
      });
    }
  }

  async function initialize() {
    const params = new URLSearchParams(windowObject.location.search);
    const projectId = params.get("projectId") || "";
    const repository = resolveProjectsRepository();
    const project = await findProject(repository, projectId);

    if (!project) {
      renderMissingProjectState();
      return;
    }

    renderProject(project);
    setupProjectQuoteForm(project, repository, getEstimateSummary(project));
    setupActions(project, repository);
  }

  windowObject.addEventListener("DOMContentLoaded", initialize);
})(window);