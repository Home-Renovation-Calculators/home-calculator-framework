(function initializeProjectSaveWorkflow() {
  const STORAGE_KEY = "heq_saved_projects";

  class ProjectRepository {
    async saveProject(_projectPayload) {
      throw new Error("saveProject must be implemented by a repository adapter.");
    }
  }

  class LocalStorageProjectRepository extends ProjectRepository {
    constructor(storageKey = STORAGE_KEY, storage = window.localStorage) {
      super();
      this.storageKey = storageKey;
      this.storage = storage;
    }

    loadProjects() {
      try {
        const raw = this.storage.getItem(this.storageKey);
        return raw ? JSON.parse(raw) : [];
      } catch (error) {
        console.warn("Unable to read saved projects from storage", error);
        return [];
      }
    }

    async saveProject(projectPayload) {
      const existingProjects = this.loadProjects();
      const nextProjects = [projectPayload, ...existingProjects].slice(0, 50);
      this.storage.setItem(this.storageKey, JSON.stringify(nextProjects));
      return projectPayload;
    }
  }

  function resolveProjectRepository() {
    const namespace = (window.HomeEstimateIQ = window.HomeEstimateIQ || {});

    // Future backend integration can provide createProjectRepository() and keep UI code unchanged.
    if (typeof namespace.createProjectRepository === "function") {
      return namespace.createProjectRepository();
    }

    if (!namespace.projectRepository) {
      namespace.projectRepository = new LocalStorageProjectRepository();
    }

    return namespace.projectRepository;
  }

  function isValidEmail(emailAddress) {
    if (!emailAddress) {
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return emailRegex.test(emailAddress.trim());
  }

  function getProjectContext() {
    const heading = document.querySelector(".estimate-header h2")?.textContent?.trim() || "Project estimate";
    const estimateTotal = document.getElementById("estimate-total")?.textContent?.trim() || "N/A";
    const estimateRange = document.getElementById("estimate-range")?.textContent?.trim() || "N/A";

    return {
      calculatorType: document.title.replace(" | HomeEstimateIQ", ""),
      estimateHeading: heading,
      estimateTotal,
      estimateRange,
    };
  }

  function getFormSnapshot() {
    const form = document.querySelector(".scope-form");
    if (!form) {
      return {};
    }

    const formData = new FormData(form);
    return Array.from(formData.entries()).reduce((snapshot, [key, value]) => {
      snapshot[key] = typeof value === "string" ? value.trim() : value;
      return snapshot;
    }, {});
  }

  function getQuoteSnapshot() {
    return {
      contractorName: document.getElementById("contractor-name")?.value?.trim() || "",
      quotedPrice: document.getElementById("quoted-price")?.value?.trim() || "",
      quoteNotes: document.getElementById("quote-notes")?.value?.trim() || "",
      quoteStatus: document.getElementById("quote-status")?.textContent?.trim() || "",
      quoteDifference: document.getElementById("quote-difference")?.textContent?.trim() || "",
      quotePercent: document.getElementById("quote-percent")?.textContent?.trim() || "",
    };
  }

  function getEstimateBreakdownSnapshot() {
    return Array.from(document.querySelectorAll(".breakdown-card .breakdown-row"))
      .map((row) => {
        const columns = row.querySelectorAll("span");
        const label = columns[0]?.textContent?.trim() || "";
        const value = columns[1]?.textContent?.trim() || "";
        return label ? { label, value } : null;
      })
      .filter(Boolean);
  }

  function buildProjectPayload({ emailAddress, projectName, userNotes }) {
    const context = getProjectContext();
    const calculatorId = new URLSearchParams(window.location.search).get("calculator") || "";
    const formSnapshot = getFormSnapshot();

    return {
      id: `project-${Date.now()}`,
      emailAddress,
      projectName,
      userNotes,
      calculatorType: context.calculatorType,
      calculatorId,
      estimateHeading: context.estimateHeading,
      estimateTotal: context.estimateTotal,
      estimateRange: context.estimateRange,
      estimateBreakdown: getEstimateBreakdownSnapshot(),
      quoteSnapshot: getQuoteSnapshot(),
      formSnapshot,
      app: "HomeEstimateIQ",
      schemaVersion: 1,
      pagePath: window.location.pathname,
      pageQuery: window.location.search,
      savedAt: new Date().toISOString(),
    };
  }

  function createModal() {
    const modal = document.createElement("section");
    modal.className = "heq-modal";
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `
      <div class="heq-modal__backdrop" data-close-modal="true"></div>
      <div class="heq-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="save-project-title">
        <div class="heq-modal__header">
          <div>
            <h3 id="save-project-title">Save Project</h3>
            <p>Save this estimate so you can revisit project details later.</p>
          </div>
          <button type="button" class="heq-modal__close" aria-label="Close dialog" data-close-modal="true">x</button>
        </div>

        <form class="heq-modal__form" novalidate>
          <div class="field-row">
            <label for="save-project-name">Project Name</label>
            <input id="save-project-name" name="save-project-name" type="text" placeholder="e.g. Primary Bathroom Renovation" required />
          </div>
          <div class="field-row">
            <label for="save-project-email">Email Address</label>
            <input id="save-project-email" name="save-project-email" type="email" placeholder="name@example.com" required />
          </div>
          <div class="field-row">
            <label for="save-project-notes">Optional Notes</label>
            <textarea id="save-project-notes" name="save-project-notes" rows="3" placeholder="Any notes you want to keep with this project"></textarea>
          </div>

          <p class="heq-modal__status" id="save-project-status" aria-live="polite"></p>

          <div class="heq-modal__post-actions" id="save-project-post-actions" hidden>
            <a class="btn btn-secondary" href="dashboard.html">View Dashboard</a>
          </div>

          <div class="heq-modal__actions">
            <button type="submit" class="btn btn-primary">Save Project</button>
            <button type="button" class="btn btn-secondary" data-close-modal="true">Cancel</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);
    return modal;
  }

  function setupModalWorkflow(triggerButton, repository) {
    const modal = createModal();
    const form = modal.querySelector(".heq-modal__form");
    const emailInput = modal.querySelector("#save-project-email");
    const projectNameInput = modal.querySelector("#save-project-name");
    const notesInput = modal.querySelector("#save-project-notes");
    const statusElement = modal.querySelector("#save-project-status");
    const postActionsElement = modal.querySelector("#save-project-post-actions");

    function resetStatus() {
      statusElement.textContent = "";
      statusElement.className = "heq-modal__status";
      emailInput.classList.remove("is-invalid");
      projectNameInput.classList.remove("is-invalid");
      postActionsElement.hidden = true;
    }

    function closeModal() {
      modal.hidden = true;
      modal.setAttribute("aria-hidden", "true");
      resetStatus();
      triggerButton.focus();
    }

    function openModal() {
      resetStatus();
      const context = getProjectContext();
      const defaultProjectName = `${context.estimateHeading} - ${new Date().toLocaleDateString("en-US")}`;
      projectNameInput.value = projectNameInput.value || defaultProjectName;

      modal.hidden = false;
      modal.setAttribute("aria-hidden", "false");
      emailInput.focus();
    }

    modal.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-modal='true']")) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        event.preventDefault();
        closeModal();
      }
    });

    triggerButton.addEventListener("click", openModal);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      resetStatus();

      const emailAddress = emailInput.value.trim();
      const projectName = projectNameInput.value.trim();
      const userNotes = notesInput.value.trim();

      if (!isValidEmail(emailAddress)) {
        statusElement.textContent = "Please enter a valid email address.";
        statusElement.classList.add("is-error");
        emailInput.classList.add("is-invalid");
        emailInput.focus();
        return;
      }

      if (!projectName) {
        statusElement.textContent = "Please enter a project name.";
        statusElement.classList.add("is-error");
        projectNameInput.classList.add("is-invalid");
        projectNameInput.focus();
        return;
      }

      const payload = buildProjectPayload({ emailAddress, projectName, userNotes });

      try {
        await repository.saveProject(payload);
        statusElement.textContent = "Project saved successfully. You can continue estimating or open your dashboard.";
        statusElement.classList.add("is-success");
        postActionsElement.hidden = false;
      } catch (error) {
        console.error("Unable to save project", error);
        statusElement.textContent = "Unable to save project right now. Please try again.";
        statusElement.classList.add("is-error");
      }
    });
  }

  window.addEventListener("DOMContentLoaded", () => {
    const triggerButton = document.getElementById("save-project-button");
    if (!triggerButton) {
      return;
    }

    const repository = resolveProjectRepository();
    setupModalWorkflow(triggerButton, repository);
  });
})();
