(function registerCalculatorApp(windowObject) {
  const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});
  const core = namespace.core || {};
  const services = (namespace.services = namespace.services || {});

  const { PricingEngine, RegionalPricingService, RegionalPricingAPI } = core;

  function deepClone(value) {
    if (typeof windowObject.structuredClone === "function") {
      return windowObject.structuredClone(value);
    }

    return JSON.parse(JSON.stringify(value));
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  }

  function toTitleCase(value) {
    return String(value || "")
      .replace(/[-_]/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(" ");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeZip(zipValue) {
    return String(zipValue || "").replace(/\D/g, "").slice(0, 5);
  }

  class EstimateCardComponent {
    constructor(elements, config) {
      this.elements = elements;
      this.config = config;
    }

    render(estimate) {
      this.elements.estimateTotal.textContent = formatCurrency(estimate.average.total);
      this.elements.estimateRange.textContent = `Typical range: ${formatCurrency(estimate.low.total)} - ${formatCurrency(estimate.high.total)}`;

      if (this.elements.estimateLow) {
        this.elements.estimateLow.textContent = formatCurrency(estimate.low.total);
      }

      if (this.elements.estimateAverage) {
        this.elements.estimateAverage.textContent = formatCurrency(estimate.average.total);
      }

      if (this.elements.estimateHigh) {
        this.elements.estimateHigh.textContent = formatCurrency(estimate.high.total);
      }

      if (this.elements.estimateLowAssumption) {
        this.elements.estimateLowAssumption.textContent = this.getLowAssumption(estimate);
      }

      if (this.elements.estimateAverageAssumption) {
        this.elements.estimateAverageAssumption.textContent = this.getAverageAssumption(estimate);
      }

      if (this.elements.estimateHighAssumption) {
        this.elements.estimateHighAssumption.textContent = this.getHighAssumption(estimate);
      }

      if (this.elements.regionalPricingSource) {
        this.elements.regionalPricingSource.textContent = this.getRegionalSourceText(estimate?.regionalProfile);
      }

      if (this.elements.zipFallbackMessage) {
        this.elements.zipFallbackMessage.textContent = this.getRegionalFallbackMessage(estimate?.regionalProfile);
      }

      this.config.categories.forEach((category) => {
        if (this.elements.breakdownRows[category]) {
          this.elements.breakdownRows[category].textContent = formatCurrency(estimate.average.breakdown[category]);
        }
      });

      if (this.elements.breakdownRows.total) {
        this.elements.breakdownRows.total.textContent = formatCurrency(estimate.average.total);
      }

      if (this.elements.estimateValue) {
        this.elements.estimateValue.textContent = formatCurrency(estimate.average.total);
      }

      if (this.elements.permitsMiscValue) {
        const permitsValue = this.elements.breakdownRows.permits?.textContent
          || this.elements.breakdownRows.demolition?.textContent
          || "Included in overall scope";
        this.elements.permitsMiscValue.textContent = permitsValue;
      }

      if (this.elements.confidenceIndicator) {
        const spread = estimate.average.total > 0 ? (estimate.high.total - estimate.low.total) / estimate.average.total : 0;
        const level = spread <= 0.35 ? "High" : spread <= 0.55 ? "Moderate" : "Directional";
        this.elements.confidenceIndicator.textContent = `Confidence: ${level}`;
      }

      if (this.elements.confidenceNote) {
        this.elements.confidenceNote.textContent = "Estimates are based on national averages and your selected project options.";
      }
    }

    getLowAssumption(estimate) {
      const finishText = this.getOptionText("finish-level");
      if (String(finishText).toLowerCase().includes("luxury") || String(finishText).toLowerCase().includes("premium")) {
        return "Assumes you keep selected premium scope but target value-oriented substitutions where possible.";
      }

      return "Assumes fewer site surprises, efficient labor sequencing, and disciplined material allowances.";
    }

    getAverageAssumption(estimate) {
      const layoutText = this.getOptionText("layout-intent");
      const layoutReference = layoutText ? `for ${layoutText.toLowerCase()}` : "for your selected scope";
      return `Assumes typical contractor productivity and permit pacing ${layoutReference}.`;
    }

    getHighAssumption(estimate) {
      const accessibilityText = this.getOptionText("accessibility-level");
      if (String(accessibilityText).toLowerCase().includes("full accessibility")) {
        return "Assumes full accessibility detailing, slower sequencing, and higher specialty installation cost.";
      }

      return "Assumes hidden-condition discoveries, premium-finish labor time, and higher allowance selections.";
    }

    getRegionalSourceText(regionalProfile) {
      if (!regionalProfile) {
        return "Regional basis: national assumptions only.";
      }

      const zipLabel = regionalProfile.normalizedZip ? ` ${regionalProfile.normalizedZip}` : "";
      if (regionalProfile.source === "zip") {
        return `Regional basis: state + ZIP${zipLabel} cost factors.`;
      }

      if (regionalProfile.source === "metro" && regionalProfile.metroName) {
        return `Regional basis: state + ${regionalProfile.metroName} factors (ZIP fallback).`;
      }

      if (regionalProfile.source === "state") {
        return "Regional basis: state cost factors (no ZIP/metro override available).";
      }

      return "Regional basis: national assumptions only.";
    }

    getRegionalFallbackMessage(regionalProfile) {
      if (!regionalProfile) {
        return "No regional profile found; using national assumptions only.";
      }

      if (regionalProfile.source === "zip") {
        return "ZIP match found: estimate includes local ZIP adjustments.";
      }

      if (regionalProfile.source === "metro" && regionalProfile.metroName) {
        return `ZIP fallback active: no direct ZIP profile was found, so ${regionalProfile.metroName} metro averages were applied.`;
      }

      if (regionalProfile.source === "state") {
        return "ZIP and metro fallback active: state-level pricing was applied for this estimate.";
      }

      return "Regional match unavailable: national assumptions were used for this estimate.";
    }

    getOptionText(fieldId) {
      const field = document.getElementById(fieldId);
      if (!field || field.tagName !== "SELECT") {
        return "";
      }

      const selectedOption = field.options[field.selectedIndex];
      return selectedOption?.text || "";
    }
  }

  class PrintSummaryComponent {
    constructor(elements, config, getSelectionSummary) {
      this.elements = elements;
      this.config = config;
      this.getSelectionSummary = getSelectionSummary;
    }

    render(estimate, regionContext) {
      const selections = this.getSelectionSummary();

      this.elements.printDate.textContent = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      this.elements.printLocation.textContent = `${regionContext.state || "N/A"}${regionContext.zip ? ` · ${regionContext.zip}` : ""}`;
      this.elements.printSelections.innerHTML = selections
        .map((item) => `\n          <div class="print-selection-row">\n            <span>${item.label}</span>\n            <strong>${item.value}</strong>\n          </div>\n        `)
        .join("");

      this.elements.printPriceRange.textContent = `${formatCurrency(estimate.low.total)} - ${formatCurrency(estimate.high.total)}`;

      this.config.categories.forEach((category) => {
        if (this.elements.printBreakdownRows[category]) {
          this.elements.printBreakdownRows[category].textContent = formatCurrency(estimate.average.breakdown[category]);
        }
      });

      this.elements.printTotal.textContent = formatCurrency(estimate.average.total);
    }
  }

  class NavigationComponent {
    constructor(navElement) {
      this.navElement = navElement;
    }

    bind() {
      if (!this.navElement) {
        return;
      }

      const links = Array.from(this.navElement.querySelectorAll("a[href^='#']"));
      links.forEach((link) => {
        link.addEventListener("click", () => {
          links.forEach((candidate) => candidate.removeAttribute("aria-current"));
          link.setAttribute("aria-current", "true");
        });
      });
    }
  }

  class ActionButtonsComponent {
    constructor(elements, handlers) {
      this.elements = elements;
      this.handlers = handlers;
    }

    bind() {
      this.elements.addToMyHomeButton?.addEventListener("click", this.handlers.onAddToMyHome);
      this.elements.downloadPdfButton?.addEventListener("click", this.handlers.onDownloadPdf);
      this.elements.saveToDashboardButton?.addEventListener("click", this.handlers.onSaveEstimate);
      this.elements.saveQuoteButton?.addEventListener("click", this.handlers.onSaveQuote);
      this.elements.printButton?.addEventListener("click", this.handlers.onPrint);
    }
  }

  class CalculatorApp {
    constructor(config) {
      this.config = config;
      this.dashboardStorage = services.dashboardStorage;
      this.pdfGeneration = services.pdfGeneration;
      this.formElement = document.querySelector(".form-card form");
      this.selectFields = this.formElement ? Array.from(this.formElement.querySelectorAll("select")) : [];
      this.scopeSections = this.formElement ? Array.from(this.formElement.querySelectorAll(".scope-section")) : [];
      this.stateInput = document.getElementById("state");
      this.zipInput = document.getElementById("zip-code");
      this.activeProjectId = new URLSearchParams(windowObject.location.search).get("projectId") || "";
      this.contractorQuotes = [];
      this.currentStepIndex = 0;
      this.estimatedMinutesPerStep = 2;

      this.elements = {
        estimateTotal: document.getElementById("estimate-total"),
        estimateRange: document.getElementById("estimate-range"),
        estimateLow: document.getElementById("estimate-low"),
        estimateAverage: document.getElementById("estimate-average"),
        estimateHigh: document.getElementById("estimate-high"),
        estimateLowAssumption: document.getElementById("estimate-low-assumption"),
        estimateAverageAssumption: document.getElementById("estimate-average-assumption"),
        estimateHighAssumption: document.getElementById("estimate-high-assumption"),
        regionalPricingSource: document.getElementById("regional-pricing-source"),
        zipFallbackMessage: document.getElementById("zip-fallback-message"),
        assumptionBreakdownList: document.getElementById("assumption-breakdown-list"),
        estimateValue: document.getElementById("estimate-value"),
        quoteInput: document.getElementById("quoted-price"),
        quoteDateInput: document.getElementById("quote-date-received"),
        quoteNameInput: document.getElementById("contractor-name"),
        quoteNotesInput: document.getElementById("quote-notes"),
        quoteExpectedRange: document.getElementById("quote-expected-range"),
        quoteTableBody: document.getElementById("quote-table-body"),
        quoteRecommendation: document.getElementById("quote-recommendation"),
        confidenceIndicator: document.getElementById("confidence-indicator"),
        confidenceNote: document.getElementById("confidence-note"),
        projectSummaryText: document.getElementById("project-summary-text"),
        costDriversList: document.getElementById("cost-drivers-list"),
        costDriverBreakdownList: document.getElementById("cost-driver-breakdown-list"),
        waysToSaveList: document.getElementById("ways-to-save-list"),
        insightsTimeline: document.getElementById("insights-timeline"),
        timelineStagesList: document.getElementById("timeline-stages-list"),
        insightsRoi: document.getElementById("insights-roi"),
        insightsRoiNote: document.getElementById("insights-roi-note"),
        contractorQuestionsList: document.getElementById("contractor-questions-list"),
        planningChecklist: document.getElementById("planning-checklist"),
        estimateFaqList: document.getElementById("estimate-faq-list"),
        protectionSummaryText: document.getElementById("protection-summary-text"),
        protectionAllowanceRisk: document.getElementById("protection-allowance-risk"),
        protectionChangeRisk: document.getElementById("protection-change-risk"),
        protectionHoldback: document.getElementById("protection-holdback"),
        protectionLegitimacyList: document.getElementById("protection-legitimacy-list"),
        protectionPaymentList: document.getElementById("protection-payment-list"),
        protectionBidNormalizationBody: document.getElementById("protection-bid-normalization-body"),
        protectionDefinitionsList: document.getElementById("protection-definitions-list"),
        protectionChangeOrderList: document.getElementById("protection-change-order-list"),
        protectionPermitList: document.getElementById("protection-permit-list"),
        protectionFinalPaymentList: document.getElementById("protection-final-payment-list"),
        protectionRedFlagsList: document.getElementById("protection-red-flags-list"),
        protectionDepositActionsList: document.getElementById("protection-deposit-actions-list"),
        helpfulTipsList: document.getElementById("helpful-tips-list"),
        guidedStepCount: document.getElementById("guided-step-count"),
        guidedStepPercent: document.getElementById("guided-step-percent"),
        guidedStepSection: document.getElementById("guided-step-section"),
        guidedStepEta: document.getElementById("guided-step-eta"),
        guidedProgressFill: document.getElementById("guided-progress-fill"),
        guidedProgressBar: document.querySelector(".guided-progress__bar"),
        scopeBackButton: document.getElementById("scope-back-button"),
        scopeNextButton: document.getElementById("scope-next-button"),
        permitsMiscValue: document.getElementById("permits-misc-value"),
        addToMyHomeButton: document.getElementById("add-to-my-home-button"),
        downloadPdfButton: document.getElementById("download-pdf-button"),
        saveToDashboardButton: document.getElementById("save-to-dashboard-button"),
        saveQuoteButton: document.getElementById("save-quote-button"),
        printButton: document.getElementById("print-estimate-button"),
        printDate: document.getElementById("print-date"),
        printLocation: document.getElementById("print-location"),
        printSelections: document.getElementById("print-selections"),
        printPriceRange: document.getElementById("print-price-range"),
        printTotal: document.getElementById("print-total"),
      };

      this.elements.breakdownRows = this.buildElementMap(config.breakdownElementIds || {});
      this.elements.printBreakdownRows = this.buildElementMap(config.printBreakdownElementIds || {});

      const pricingConfig = deepClone(config.pricingConfig);
      const regionalPricingConfig = deepClone(config.regionalPricingConfig);

      this.regionalService = new RegionalPricingService(regionalPricingConfig);
      this.pricingApi = config.pricingApiBaseUrl ? new RegionalPricingAPI(config.pricingApiBaseUrl) : null;
      this.engine = new PricingEngine(pricingConfig, this.regionalService);

      this.estimateCard = new EstimateCardComponent(this.elements, config);
      this.printSummary = new PrintSummaryComponent(this.elements, config, () => this.getSelectionSummary());
      this.navigation = new NavigationComponent(document.querySelector(".site-nav"));
      this.actionButtons = new ActionButtonsComponent(this.elements, {
        onAddToMyHome: () => this.handleAddToMyHome(),
        onDownloadPdf: () => this.handleDownloadPdf(),
        onSaveEstimate: () => this.handleSaveEstimate(),
        onSaveQuote: () => this.handleSaveQuote(),
        onPrint: () => this.handlePrint(),
      });
    }

    initializeGuidedFlow() {
      if (!this.scopeSections.length) {
        return;
      }

      this.scopeSections.forEach((section, index) => {
        const active = index === this.currentStepIndex;
        section.hidden = !active;
        section.classList.toggle("is-active", active);
        section.classList.toggle("is-complete", index < this.currentStepIndex);
        section.setAttribute("aria-hidden", String(!active));
      });

      this.updateGuidedProgressUI();
    }

    updateGuidedProgressUI() {
      const totalSteps = this.scopeSections.length;
      if (!totalSteps) {
        return;
      }

      const currentStep = this.currentStepIndex + 1;
      const percentComplete = Math.round((currentStep / totalSteps) * 100);
      const remainingSteps = Math.max(0, totalSteps - currentStep);
      const remainingMinutes = remainingSteps * this.estimatedMinutesPerStep;
      const activeSection = this.scopeSections[this.currentStepIndex];
      const sectionTitle = activeSection?.getAttribute("data-step-title") || `Step ${currentStep}`;

      if (this.elements.guidedStepCount) {
        this.elements.guidedStepCount.textContent = `Step ${currentStep} of ${totalSteps}`;
      }

      if (this.elements.guidedStepPercent) {
        this.elements.guidedStepPercent.textContent = `${percentComplete}% complete`;
      }

      if (this.elements.guidedStepSection) {
        this.elements.guidedStepSection.textContent = sectionTitle;
      }

      if (this.elements.guidedStepEta) {
        this.elements.guidedStepEta.textContent = remainingMinutes > 0
          ? `About ${remainingMinutes} min remaining`
          : "Estimate setup complete";
      }

      if (this.elements.guidedProgressFill) {
        this.elements.guidedProgressFill.style.width = `${percentComplete}%`;
      }

      if (this.elements.guidedProgressBar) {
        this.elements.guidedProgressBar.setAttribute("aria-valuenow", String(percentComplete));
      }

      if (this.elements.scopeBackButton) {
        this.elements.scopeBackButton.disabled = this.currentStepIndex === 0;
      }

      if (this.elements.scopeNextButton) {
        this.elements.scopeNextButton.textContent = currentStep >= totalSteps ? "Review Estimate" : "Next";
      }
    }

    goToStep(index) {
      if (!this.scopeSections.length) {
        return;
      }

      const total = this.scopeSections.length;
      const nextIndex = Math.max(0, Math.min(total - 1, index));
      this.currentStepIndex = nextIndex;

      this.scopeSections.forEach((section, sectionIndex) => {
        const active = sectionIndex === this.currentStepIndex;
        section.hidden = !active;
        section.classList.toggle("is-active", active);
        section.classList.toggle("is-complete", sectionIndex < this.currentStepIndex);
        section.setAttribute("aria-hidden", String(!active));
      });

      this.updateGuidedProgressUI();
      this.scopeSections[this.currentStepIndex]?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    handleStepNext() {
      if (!this.scopeSections.length) {
        return;
      }

      if (this.currentStepIndex >= this.scopeSections.length - 1) {
        document.getElementById("estimate-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      this.goToStep(this.currentStepIndex + 1);
    }

    handleStepBack() {
      if (!this.scopeSections.length || this.currentStepIndex <= 0) {
        return;
      }

      this.goToStep(this.currentStepIndex - 1);
    }

    getComplexityAssessment() {
      const selectedTexts = Object.values(this.getSelectedOptionTexts()).map((value) => String(value || "").toLowerCase());
      const notesText = String(document.getElementById("notes")?.value || "").toLowerCase();

      const highComplexitySignals = ["major", "premium", "luxury", "custom", "full", "multi", "complex", "freestanding", "stone", "marble", "metal", "structural"];
      const mediumComplexitySignals = ["semi", "standard", "enhanced", "moderate", "island", "open concept", "tile"];
      const lowComplexitySignals = ["none", "minor", "refresh", "small", "basic", "keep existing", "partial"];

      let complexityScore = 0;
      selectedTexts.forEach((text) => {
        if (highComplexitySignals.some((signal) => text.includes(signal))) {
          complexityScore += 2;
        } else if (mediumComplexitySignals.some((signal) => text.includes(signal))) {
          complexityScore += 1;
        } else if (lowComplexitySignals.some((signal) => text.includes(signal))) {
          complexityScore -= 1;
        }
      });

      if (notesText.length > 40) {
        complexityScore += 1;
      }

      if (complexityScore <= 1) {
        return {
          level: "DIY Friendly",
          reason: "Your selections suggest straightforward scope and lower technical complexity for planning and execution.",
          key: "diy-friendly",
        };
      }

      if (complexityScore <= 4) {
        return {
          level: "DIY With Experience",
          reason: "Your current scope includes moderate finish and coordination requirements that often benefit from prior project experience.",
          key: "diy-experienced",
        };
      }

      return {
        level: "Professional Recommended",
        reason: "Your selected scope includes higher complexity systems, premium materials, or major coordination where licensed professionals are typically recommended.",
        key: "professional",
      };
    }

    getProjectInsightsData(estimate) {
      const selectedTexts = Object.values(this.getSelectedOptionTexts()).map((value) => String(value || "").toLowerCase());
      const selectedOptionTexts = this.getSelectedOptionTexts();
      const complexity = this.getComplexityAssessment();

      const permitRequired = selectedTexts.some((text) =>
        text.includes("major")
        || text.includes("electrical")
        || text.includes("plumbing")
        || text.includes("full")
        || text.includes("structural")
      );

      const premiumSignals = selectedTexts.some((text) =>
        text.includes("premium")
        || text.includes("luxury")
        || text.includes("custom")
        || text.includes("stone")
        || text.includes("marble")
      );

      const timelineByCalculator = {
        "bathroom-remodel": { min: 2, max: 4, unit: "weeks" },
        "kitchen-remodel": { min: 4, max: 8, unit: "weeks" },
        "deck-builder": { min: 1, max: 3, unit: "weeks" },
        "roof-replacement": { min: 2, max: 5, unit: "days" },
        "flooring-installation": { min: 3, max: 10, unit: "days" },
      };

      const baseTimeline = timelineByCalculator[this.config.calculatorId] || { min: 2, max: 6, unit: "weeks" };
      let minTimeline = baseTimeline.min;
      let maxTimeline = baseTimeline.max;

      if (complexity.key === "professional") {
        maxTimeline += baseTimeline.unit === "days" ? 2 : 2;
      } else if (complexity.key === "diy-friendly") {
        maxTimeline = Math.max(minTimeline, maxTimeline - 1);
      }

      const roiByCalculator = {
        "bathroom-remodel": "60-70%",
        "kitchen-remodel": "70-85%",
        "deck-builder": "60-75%",
        "roof-replacement": "55-65%",
        "flooring-installation": "55-70%",
      };

      const budgetGuidance = [
        "Consider budgeting an additional 10-15% for unforeseen issues.",
        premiumSignals
          ? "Premium materials generally increase resale value."
          : "Mid-range materials often balance value and long-term durability.",
        permitRequired
          ? "Major plumbing or electrical changes often require permits."
          : "Confirm permit requirements with your local building department before work begins.",
      ];

      const checklist = [
        "Define budget",
        "Gather inspiration",
        "Request 3 contractor quotes",
        "Verify licensing",
        permitRequired ? "Understand permit requirements" : "Confirm whether permits are required",
        "Reserve contingency budget",
      ];

      const highCostStates = ["California", "New York", "Massachusetts", "Washington", "New Jersey", "Hawaii"];
      const locationState = String(selectedOptionTexts.state || "");
      const fixtureCountValue = Number(document.getElementById("fixture-count")?.value || 0);

      const costDrivers = [];
      const avgBreakdown = estimate?.average?.breakdown || {};
      const estimateTotal = Object.values(avgBreakdown).reduce((sum, value) => sum + Number(value || 0), 0);

      const rankedBreakdown = Object.entries(avgBreakdown)
        .map(([key, value]) => ({
          label: key === "permits" ? "Permits and compliance" : toTitleCase(key),
          value: Number(value || 0),
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 2);

      rankedBreakdown.forEach((item) => {
        const share = estimateTotal > 0 ? Math.round((item.value / estimateTotal) * 100) : 0;
        costDrivers.push({
          text: `${item.label} currently represent about ${share}% of your estimated budget.`,
          impact: share >= 28 ? "High impact" : "Medium impact",
        });
      });

      const finishLevel = String(selectedOptionTexts["finish-level"] || "").toLowerCase();
      if (finishLevel.includes("luxury")) {
        costDrivers.push({ text: "Luxury finish selections usually increase both material and installation costs.", impact: "High impact" });
      } else if (finishLevel.includes("premium")) {
        costDrivers.push({ text: "Premium finishes add specialized labor and longer lead times.", impact: "High impact" });
      }

      const showerType = String(selectedOptionTexts["shower-tub-config"] || "").toLowerCase();
      if (showerType.includes("freestanding")) {
        costDrivers.push({ text: "Freestanding tub plans can require extra plumbing runs and reinforcement.", impact: "Medium impact" });
      }

      const layoutIntent = String(selectedOptionTexts["layout-intent"] || "").toLowerCase();
      if (layoutIntent.includes("multiple plumbing fixtures") || layoutIntent.includes("walls")) {
        costDrivers.push({ text: "Layout moves that shift plumbing and walls typically increase both schedule and rough-in costs.", impact: "High impact" });
      }

      if (fixtureCountValue >= 4) {
        costDrivers.push({ text: "Higher fixture counts increase rough-in complexity and finish labor.", impact: "Medium impact" });
      }

      const accessibilityLevel = String(selectedOptionTexts["accessibility-level"] || "").toLowerCase();
      if (accessibilityLevel.includes("full accessibility") || accessibilityLevel.includes("enhanced")) {
        costDrivers.push({ text: "Accessibility upgrades often add framing, hardware, and specialized installation time.", impact: "Medium impact" });
      }

      if (highCostStates.includes(locationState)) {
        costDrivers.push({ text: `${locationState} often has above-average labor and permit pricing.`, impact: "Medium impact" });
      }

      const waysToSave = [
        "Keep plumbing locations as-is when possible to avoid rough-in changes.",
        "Choose one statement finish and use durable mid-range materials elsewhere.",
        "Request itemized quotes so you can compare labor, material, and allowance gaps.",
      ];

      if (finishLevel.includes("luxury") || finishLevel.includes("premium")) {
        waysToSave.push("Phase non-essential upgrades into a second project after core work is complete.");
      }

      if (showerType.includes("freestanding")) {
        waysToSave.push("Compare freestanding tub costs against alcove options before finalizing fixtures.");
      }

      const timelineStages = [
        "Planning, measurements, and final scope lock",
        "Material ordering, permit coordination, and contractor scheduling",
        "Demolition, rough plumbing/electrical, and inspections",
        "Tile, fixtures, paint, and final punch list",
      ];

      const contractorQuestions = [
        "What waterproofing system do you use and what warranty do you provide?",
        "Will you provide a line-item scope with allowance assumptions?",
        "How do you document and price change orders?",
        permitRequired
          ? "Who is responsible for permits, inspections, and code corrections?"
          : "Can you confirm in writing whether permits are required for this scope?",
        "What is the expected daily crew schedule and project communication process?",
      ];

      const faqItems = [
        {
          question: "How accurate is this estimate compared with contractor quotes?",
          answer: "This estimate is designed for planning and should be directionally close when scope is matched. Final pricing depends on site conditions, labor market timing, and quote inclusions.",
        },
        {
          question: "How much contingency should I include?",
          answer: permitRequired
            ? "For remodels with plumbing or electrical changes, a 15-20% contingency is usually safer."
            : "A 10-15% contingency usually covers hidden conditions and normal change orders.",
        },
        {
          question: "What upgrades offer the strongest resale return?",
          answer: "Well-executed mid-range updates, durable waterproofing, and timeless finishes usually outperform ultra-custom choices on ROI.",
        },
      ];

      const roiNarrativeByCalculator = {
        "bathroom-remodel": "Mid-range bathroom remodels typically recover more value than ultra-premium upgrades in most markets.",
        "kitchen-remodel": "Kitchen ROI often improves when layout functionality and durable finishes are prioritized over luxury-only upgrades.",
        "deck-builder": "Deck ROI is strongest with low-maintenance materials and clean integration with existing exterior design.",
        "roof-replacement": "Roof replacements are often value-preserving projects that support homeability and inspection outcomes.",
        "flooring-installation": "Flooring ROI improves with durable materials that align with neighborhood expectations.",
      };

      const fallbackCostDrivers = [
        {
          text: "Labor and materials are the largest portions of most remodeling budgets.",
          impact: "Medium impact",
        },
      ];

      const spreadPercent = estimate?.average?.total > 0
        ? Math.round(((estimate.high.total - estimate.low.total) / estimate.average.total) * 100)
        : 45;

      const layoutChangeSignal = layoutIntent.includes("walls") || layoutIntent.includes("multiple plumbing fixtures");
      const allowanceRiskScore = Math.min(
        95,
        Math.round(
          (premiumSignals ? 26 : 14)
          + (permitRequired ? 16 : 8)
          + (layoutChangeSignal ? 16 : 6)
          + (complexity.key === "professional" ? 15 : complexity.key === "diy-experienced" ? 8 : 4)
          + (spreadPercent * 0.35)
        )
      );

      const changeOrderRiskScore = Math.min(
        95,
        Math.round(
          (layoutChangeSignal ? 25 : 12)
          + (permitRequired ? 15 : 7)
          + (fixtureCountValue >= 4 ? 10 : 4)
          + (accessibilityLevel.includes("full accessibility") ? 10 : accessibilityLevel.includes("enhanced") ? 7 : 3)
          + (spreadPercent * 0.32)
        )
      );

      const toRiskLabel = (score) => {
        if (score >= 70) {
          return "High";
        }

        if (score >= 45) {
          return "Moderate";
        }

        return "Low";
      };

      const holdbackText = changeOrderRiskScore >= 70 ? "12-15%" : changeOrderRiskScore >= 45 ? "10%" : "8-10%";
      const contingencyLowRate = permitRequired || complexity.key === "professional" ? 0.15 : 0.1;
      const contingencyHighRate = permitRequired || complexity.key === "professional" ? 0.2 : 0.15;
      const contingencyRangeText = `${formatCurrency(Math.round(estimate.average.total * contingencyLowRate))}-${formatCurrency(Math.round(estimate.average.total * contingencyHighRate))}`;
      const allowancePlaceholderTarget = formatCurrency(Math.round(estimate.average.total * 0.2));

      const quoteSlots = [this.contractorQuotes[0], this.contractorQuotes[1], this.contractorQuotes[2]];
      const quoteStatusCell = (quote) => {
        if (!quote) {
          return "Not submitted";
        }

        return `${formatCurrency(Number(quote.quoteAmount || 0))} (${quote.statusLabel || "Quote"})`;
      };

      const protectionInsights = {
        summary: `Current protection profile: ${toRiskLabel(allowanceRiskScore)} allowance exposure, ${toRiskLabel(changeOrderRiskScore)} change-order exposure. Keep at least ${contingencyRangeText} in contingency while this scope is finalized.`,
        allowanceRiskLabel: `${toRiskLabel(allowanceRiskScore)} (${allowanceRiskScore}%)`,
        changeRiskLabel: `${toRiskLabel(changeOrderRiskScore)} (${changeOrderRiskScore}%)`,
        holdbackText,
        legitimacyChecklist: [
          "Verify active contractor license, general liability insurance, and worker coverage.",
          "Confirm who supervises your project daily and who can authorize scope changes.",
          "Request 3 recent bathroom projects with similar budget and finish level.",
          "Check unresolved complaints, liens, and warranty response history.",
          "Require written inclusions, exclusions, and allowance schedule before deposit.",
        ],
        paymentScheduleGuidance: [
          "Keep initial deposit modest and linked to mobilization plus documented ordering.",
          "Release progress payments only after milestone proof: rough-in, waterproofing, tile, and fixture completion.",
          "Never pay for unfinished future work; tie releases to completed verified scope.",
          `Retain ${holdbackText} until punch list, permits, and warranty packet are complete.`,
        ],
        bidNormalizationRows: [
          {
            lane: "Waterproofing scope",
            a: quoteStatusCell(quoteSlots[0]),
            b: quoteStatusCell(quoteSlots[1]),
            c: quoteStatusCell(quoteSlots[2]),
            normalize: "Require same named method and material layers before comparing totals.",
          },
          {
            lane: "Allowances (tile, vanity, glass)",
            a: "Check model list",
            b: "Check model list",
            c: "Check model list",
            normalize: `Normalize allowance placeholders near ${allowancePlaceholderTarget} total (or same model specs) with markup shown.`,
          },
          {
            lane: "Permit and inspections",
            a: "Included?",
            b: "Included?",
            c: "Included?",
            normalize: "Assign permit owner and inspection responsibility in writing on every bid.",
          },
          {
            lane: "Change-order pricing",
            a: "Written?",
            b: "Written?",
            c: "Written?",
            normalize: "Require labor rate, markup, and schedule-impact method across all bids.",
          },
        ],
        definitions: [
          {
            term: "Allowance",
            meaning: "A placeholder budget for an item not fully selected yet.",
            risk: "If your final selection costs more, you pay the gap plus markup.",
          },
          {
            term: "Exclusion",
            meaning: "Work or materials not included in the quoted total.",
            risk: "Excluded items return later as added cost.",
          },
          {
            term: "Change Order",
            meaning: "A signed contract change that modifies scope, cost, or schedule.",
            risk: "Verbal-only changes usually become disputed charges.",
          },
          {
            term: "Contingency",
            meaning: "Reserved funds for hidden conditions and unavoidable unknowns.",
            risk: `Without contingency (${contingencyRangeText} suggested), quality cuts or debt pressure increase.`,
          },
          {
            term: "Hold Point",
            meaning: "An inspection checkpoint before work can continue.",
            risk: "Skipping hold points can hide defects behind walls and tile.",
          },
        ],
        changeOrderRules: [
          "Accept only changes that improve safety, code compliance, or core durability.",
          "Refuse same-day verbal changes without written full-price impact and added days.",
          "Require line-item labor, materials, markup, and schedule impact before approval.",
          "Do not let work proceed until the signed change order is complete.",
          "Track cumulative change-order spend weekly against contingency.",
        ],
        permitReminders: [
          permitRequired
            ? "This scope likely needs permits. Confirm permit pull owner in writing before work starts."
            : "Permit needs can vary by jurisdiction. Confirm requirements in writing before signing.",
          "Set inspections before close-in: rough plumbing, rough electrical, and waterproofing hold points.",
          "Capture inspection signoffs and photos before walls are closed.",
          "If high-risk scope is present, consider independent quality verification before tile closeout.",
        ],
        finalPaymentChecklist: [
          "Signed punch list completed with dated photo evidence.",
          "Final permit inspections passed and closeout documents delivered.",
          "Warranty packet includes installer contact, model numbers, and coverage terms.",
          `Final holdback (${holdbackText}) released only after all deliverables are complete.`,
        ],
        redFlags: [
          { text: "Vague scope language and missing line-item detail.", impact: "High risk" },
          { text: "Verbal-only change requests with no signed pricing.", impact: "High risk" },
          { text: "Large allowances with no model numbers or markup rules.", impact: "High risk" },
          { text: "No written change-order process before kickoff.", impact: "High risk" },
          { text: "Payment requests not tied to inspection-ready milestones.", impact: "High risk" },
        ],
        depositActions: [
          "Lock model numbers for all major allowance categories (tile, vanity, glass, fixtures).",
          "Sign inclusions and exclusions addendum with permit responsibility assigned.",
          "Set written hold points for rough-in and waterproofing inspections.",
          "Sign change-order pricing rules with labor rate and markup method.",
          "Confirm communication cadence and daily project lead.",
          `Reserve contingency ${contingencyRangeText} and restrict use to documented unknowns.`,
        ],
      };

      const spreadPercentLabel = `${spreadPercent}%`;
      const assumptionBreakdown = [
        `Range spread is currently ${spreadPercentLabel} based on your selected scope and regional pricing source.`,
        permitRequired
          ? "Permit-dependent scope is selected; inspection timing and code updates can shift labor costs."
          : "Permit requirements may still vary by jurisdiction; verify before contract signing.",
        premiumSignals
          ? "Premium finish selections are included; material lead times and specialty labor can widen final bids."
          : "Mid-range finish assumptions are included to balance durability and budget predictability.",
        `Allowance and change-order exposure currently trend ${toRiskLabel(Math.round((allowanceRiskScore + changeOrderRiskScore) / 2)).toLowerCase()}; lock model numbers early to narrow variance.`,
      ];

      return {
        complexity,
        timeline: `${minTimeline}-${maxTimeline} ${baseTimeline.unit}`,
        roi: roiByCalculator[this.config.calculatorId] || "55-70%",
        roiNarrative: roiNarrativeByCalculator[this.config.calculatorId] || "Prioritize durable, broadly appealing finishes to support long-term value.",
        budgetGuidance,
        costDrivers: costDrivers.length ? costDrivers.slice(0, 5) : fallbackCostDrivers,
        waysToSave: waysToSave.slice(0, 5),
        timelineStages,
        contractorQuestions,
        faqItems,
        checklist,
        protectionInsights,
        assumptionBreakdown,
      };
    }

    buildCostDriverBreakdown(estimate) {
      const breakdown = estimate?.average?.breakdown || {};
      const total = Number(estimate?.average?.total || 0);
      const materials = Number(breakdown.materials || 0);

      const estimatedTile = Math.round(materials * 0.38);
      const estimatedFixtures = Math.round(materials * 0.3);
      const rows = [
        { label: "Labor", value: Number(breakdown.labor || 0), note: "Installation and trade coordination" },
        { label: "Tile & waterproofing materials", value: estimatedTile, note: "Surface finish and wet-area prep" },
        { label: "Plumbing", value: Number(breakdown.plumbing || 0), note: "Rough-in, fixture connections, and testing" },
        { label: "Fixtures", value: estimatedFixtures, note: "Toilet, sink, faucets, shower/tub hardware" },
      ];

      return rows.map((row) => {
        const share = total > 0 ? Math.round((row.value / total) * 100) : 0;
        return {
          ...row,
          share,
          displayValue: formatCurrency(row.value),
        };
      });
    }

    renderProjectInsights(estimate) {
      const insights = this.getProjectInsightsData(estimate);

      if (this.elements.costDriversList) {
        this.elements.costDriversList.innerHTML = insights.costDrivers
          .map((driver) => `<li class="cost-driver-item"><span>${escapeHtml(driver.text)}</span><strong class="driver-impact">${escapeHtml(driver.impact)}</strong></li>`)
          .join("");
      }

      if (this.elements.waysToSaveList) {
        this.elements.waysToSaveList.innerHTML = insights.waysToSave.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
      }

      if (this.elements.insightsTimeline) {
        this.elements.insightsTimeline.textContent = insights.timeline;
      }

      if (this.elements.timelineStagesList) {
        this.elements.timelineStagesList.innerHTML = insights.timelineStages.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
      }

      if (this.elements.insightsRoi) {
        this.elements.insightsRoi.textContent = insights.roi;
      }

      if (this.elements.insightsRoiNote) {
        this.elements.insightsRoiNote.textContent = insights.roiNarrative;
      }

      if (this.elements.contractorQuestionsList) {
        this.elements.contractorQuestionsList.innerHTML = insights.contractorQuestions.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
      }

      if (this.elements.planningChecklist) {
        this.elements.planningChecklist.innerHTML = insights.checklist.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
      }

      if (this.elements.estimateFaqList) {
        this.elements.estimateFaqList.innerHTML = insights.faqItems
          .map((item) => `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`)
          .join("");
      }

      if (this.elements.assumptionBreakdownList) {
        this.elements.assumptionBreakdownList.innerHTML = (insights.assumptionBreakdown || [])
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join("");
      }

      if (this.elements.costDriverBreakdownList) {
        const breakdownRows = this.buildCostDriverBreakdown(estimate);
        this.elements.costDriverBreakdownList.innerHTML = breakdownRows
          .map((row) => `<li class="cost-driver-item"><span>${escapeHtml(row.label)}: ${escapeHtml(row.displayValue)} (${escapeHtml(String(row.share))}%) · ${escapeHtml(row.note)}</span><strong class="driver-impact">${escapeHtml(String(row.share))}%</strong></li>`)
          .join("");
      }

      const protection = insights.protectionInsights;
      if (protection) {
        if (this.elements.protectionSummaryText) {
          this.elements.protectionSummaryText.textContent = protection.summary;
        }

        if (this.elements.protectionAllowanceRisk) {
          this.elements.protectionAllowanceRisk.textContent = protection.allowanceRiskLabel;
        }

        if (this.elements.protectionChangeRisk) {
          this.elements.protectionChangeRisk.textContent = protection.changeRiskLabel;
        }

        if (this.elements.protectionHoldback) {
          this.elements.protectionHoldback.textContent = protection.holdbackText;
        }

        if (this.elements.protectionLegitimacyList) {
          this.elements.protectionLegitimacyList.innerHTML = protection.legitimacyChecklist.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
        }

        if (this.elements.protectionPaymentList) {
          this.elements.protectionPaymentList.innerHTML = protection.paymentScheduleGuidance.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
        }

        if (this.elements.protectionBidNormalizationBody) {
          this.elements.protectionBidNormalizationBody.innerHTML = protection.bidNormalizationRows
            .map((row) => `<tr><td>${escapeHtml(row.lane)}</td><td>${escapeHtml(row.a)}</td><td>${escapeHtml(row.b)}</td><td>${escapeHtml(row.c)}</td><td>${escapeHtml(row.normalize)}</td></tr>`)
            .join("");
        }

        if (this.elements.protectionDefinitionsList) {
          this.elements.protectionDefinitionsList.innerHTML = protection.definitions
            .map((item) => `<details><summary>${escapeHtml(item.term)}</summary><p>${escapeHtml(item.meaning)} ${escapeHtml(item.risk)}</p></details>`)
            .join("");
        }

        if (this.elements.protectionChangeOrderList) {
          this.elements.protectionChangeOrderList.innerHTML = protection.changeOrderRules.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
        }

        if (this.elements.protectionPermitList) {
          this.elements.protectionPermitList.innerHTML = protection.permitReminders.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
        }

        if (this.elements.protectionFinalPaymentList) {
          this.elements.protectionFinalPaymentList.innerHTML = protection.finalPaymentChecklist.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
        }

        if (this.elements.protectionRedFlagsList) {
          this.elements.protectionRedFlagsList.innerHTML = protection.redFlags
            .map((item) => `<li class="cost-driver-item"><span>${escapeHtml(item.text)}</span><strong class="driver-impact">${escapeHtml(item.impact)}</strong></li>`)
            .join("");
        }

        if (this.elements.protectionDepositActionsList) {
          this.elements.protectionDepositActionsList.innerHTML = protection.depositActions.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
        }
      }
    }

    getQuoteAnalysisService() {
      return namespace.services?.contractorQuoteAnalysis || {
        analyzeQuote(amount, estimateSummary) {
          const quoteAmount = Number(amount || 0);
          const average = Number(estimateSummary?.average || 0);
          const low = Number(estimateSummary?.low || 0);
          const high = Number(estimateSummary?.high || 0);
          const differenceFromAverage = Math.round(quoteAmount - average);

          if (quoteAmount < low) {
            return {
              statusKey: "below",
              statusLabel: "Below Expected Range",
              statusClass: "quote-status-below",
              differenceFromAverage,
              recommendation: "This quote is significantly lower than expected. Verify that all required work is included.",
            };
          }

          if (quoteAmount <= high) {
            return {
              statusKey: "within",
              statusLabel: "Within Expected Range",
              statusClass: "quote-status-within",
              differenceFromAverage,
              recommendation: "This quote falls within the expected range.",
            };
          }

          if (quoteAmount <= Math.round(high * 1.15)) {
            return {
              statusKey: "slightly-above",
              statusLabel: "Slightly Above Expected Range",
              statusClass: "quote-status-slightly-above",
              differenceFromAverage,
              recommendation: "This quote is slightly above expected. Review scope details and negotiate line items.",
            };
          }

          return {
            statusKey: "significantly-above",
            statusLabel: "Significantly Above Expected Range",
            statusClass: "quote-status-significantly-above",
            differenceFromAverage,
            recommendation: "This quote is considerably higher than expected. Consider requesting additional quotes.",
          };
        },
        formatDifference(value) {
          const numericValue = Number(value || 0);
          const prefix = numericValue > 0 ? "+" : "";
          return `${prefix}${formatCurrency(numericValue)}`;
        },
        formatCurrency,
      };
    }

    getCurrentEstimateSummary() {
      const estimate = this.engine.buildEstimate(this.getSelectedOptions(), this.getRegionContext());
      return {
        low: estimate.low.total,
        average: estimate.average.total,
        high: estimate.high.total,
      };
    }

    renderQuoteTable(estimateSummary) {
      if (this.elements.quoteExpectedRange) {
        this.elements.quoteExpectedRange.textContent = `${formatCurrency(estimateSummary.low)} - ${formatCurrency(estimateSummary.high)}`;
      }

      if (this.elements.quoteTableBody) {
        if (!this.contractorQuotes.length) {
          this.elements.quoteTableBody.innerHTML = '<tr><td colspan="5" class="quote-table-empty">No contractor quotes added yet.</td></tr>';
        } else {
          const analysisService = this.getQuoteAnalysisService();
          this.elements.quoteTableBody.innerHTML = this.contractorQuotes
            .map((quote) => `
              <tr>
                <td>${escapeHtml(quote.contractorName)}</td>
                <td>${escapeHtml(analysisService.formatCurrency(quote.quoteAmount))}</td>
                <td>${escapeHtml(analysisService.formatDifference(quote.differenceFromAverage))}</td>
                <td><span class="status-badge ${escapeHtml(quote.statusClass)}">${escapeHtml(quote.statusLabel)}</span></td>
                <td>${escapeHtml(quote.notes || "-")}${quote.dateReceived ? `<div class="quote-received-date">${escapeHtml(quote.dateReceived)}</div>` : ""}</td>
              </tr>
            `)
            .join("");
        }
      }

      if (this.elements.quoteRecommendation) {
        const latestQuote = this.contractorQuotes[0];
        this.elements.quoteRecommendation.textContent = latestQuote
          ? latestQuote.recommendation
          : "Add a quote to generate a recommendation.";
      }
    }

    async persistQuotesToActiveProject() {
      if (!this.activeProjectId) {
        return;
      }

      const repository = this.resolveProjectsRepository();
      if (!repository || typeof repository.updateProjectById !== "function") {
        return;
      }

      await repository.updateProjectById(this.activeProjectId, (project) => ({
        ...project,
        contractorQuotes: this.contractorQuotes,
      }));
    }

    async loadActiveProjectQuotes() {
      if (!this.activeProjectId) {
        return;
      }

      const repository = this.resolveProjectsRepository();
      if (!repository || typeof repository.getProjectById !== "function") {
        return;
      }

      const project = await repository.getProjectById(this.activeProjectId);
      if (!project || !Array.isArray(project.contractorQuotes)) {
        return;
      }

      this.contractorQuotes = project.contractorQuotes;
    }

    buildDynamicProjectSummary() {
      const summaryValues = this.getSelectionSummary()
        .filter((item) => item.label !== "Location" && item.label !== "Notes")
        .map((item) => item.value)
        .filter((value) => value && value !== "Not specified");

      const selectedParts = summaryValues.slice(0, 5);
      if (!selectedParts.length) {
        return "This estimate reflects your selected scope, finish level, and location assumptions for planning purposes.";
      }

      if (selectedParts.length === 1) {
        return `This estimate assumes ${selectedParts[0].toLowerCase()} project conditions based on your current selections.`;
      }

      const leading = selectedParts.slice(0, -1).map((part) => part.toLowerCase());
      const trailing = selectedParts[selectedParts.length - 1].toLowerCase();

      return `This estimate assumes ${leading.join(", ")} and ${trailing} based on your selected project options.`;
    }

    getHelpfulTips() {
      const tipsByCalculator = {
        "bathroom-remodel": [
          "Get at least three contractor quotes before committing.",
          "Budget 10-20% for hidden plumbing or moisture issues.",
          "Waterproofing quality often matters more than fixture upgrades."
        ],
        "kitchen-remodel": [
          "Finalize appliance specs early to avoid cabinet and utility rework.",
          "Budget 10-20% for electrical and plumbing surprises behind walls.",
          "Prioritize layout flow first, then allocate upgrades to finishes."
        ],
        "roof-replacement": [
          "Confirm ventilation and flashing scope in every contractor proposal.",
          "Budget 10-20% for potential decking or structural repairs.",
          "Review material lead times before locking your installation date."
        ],
        "deck-builder": [
          "Ask contractors to separate framing, decking, and railing costs.",
          "Budget 10-20% for site grading, footing, or permit adjustments.",
          "Low-maintenance materials can reduce long-term ownership costs."
        ],
        "flooring-installation": [
          "Request subfloor inspection details in each contractor quote.",
          "Budget 10-20% for leveling, moisture mitigation, or transition work.",
          "Order extra material to cover cuts, waste, and future repairs."
        ],
      };

      return tipsByCalculator[this.config.calculatorId] || [
        "Get at least three contractor quotes before committing.",
        "Budget 10-20% for unexpected costs and scope changes.",
        "Compare material quality and warranty terms, not just total price."
      ];
    }

    renderReportNarrative() {
      if (this.elements.projectSummaryText) {
        this.elements.projectSummaryText.textContent = this.buildDynamicProjectSummary();
      }

      if (this.elements.helpfulTipsList) {
        const tips = this.getHelpfulTips();
        this.elements.helpfulTipsList.innerHTML = tips.map((tip) => `<li>${tip}</li>`).join("");
      }
    }

    buildElementMap(idMap) {
      return Object.entries(idMap).reduce((elements, [key, elementId]) => {
        elements[key] = document.getElementById(elementId);
        return elements;
      }, {});
    }

    getSelectedOptions() {
      return this.selectFields.reduce((options, select) => {
        options[select.id] = select.value;
        return options;
      }, {});
    }

    getSelectedOptionTexts() {
      return this.selectFields.reduce((options, select) => {
        const selectedOption = select.options[select.selectedIndex];
        options[select.id] = selectedOption ? selectedOption.text : select.value;
        return options;
      }, {});
    }

    getRegionContext() {
      return {
        state: this.stateInput?.value || "",
        zip: normalizeZip(this.zipInput?.value || ""),
      };
    }

    getSelectionSummary() {
      const selectedValues = this.getSelectedOptions();
      const selectedTexts = this.getSelectedOptionTexts();

      return this.config.selectionSummaryFields.map((field) => {
        if (field.type === "location") {
          return {
            label: field.label,
            value: `${this.stateInput?.value || ""}${this.zipInput?.value ? ` · ${this.zipInput.value}` : ""}`,
          };
        }

        if (field.type === "input") {
          const inputElement = document.getElementById(field.fieldId);
          return {
            label: field.label,
            value: inputElement?.value || field.fallback || "Not specified",
          };
        }

        if (field.type === "select") {
          const value = field.useOptionText ? selectedTexts[field.fieldId] : selectedValues[field.fieldId];
          return {
            label: field.label,
            value: value || field.fallback || "Not specified",
          };
        }

        return {
          label: field.label,
          value: field.fallback || "Not specified",
        };
      });
    }

    createDashboardSummary(estimate) {
      const selectedValues = this.getSelectedOptions();
      const selectedTexts = this.getSelectedOptionTexts();
      const region = this.getRegionContext();
      const now = new Date();

      const titleField = this.config.dashboard.titleFieldId;
      const titleSource = this.config.dashboard.titleUsesOptionText ? selectedTexts : selectedValues;
      const titleValue = titleSource[titleField] || "Project";

      const descriptionValues = this.config.dashboard.descriptionFieldIds.map((fieldId) => {
        const source = this.config.dashboard.descriptionUsesOptionText ? selectedTexts : selectedValues;
        return source[fieldId] || "";
      });

      return {
        id: `${now.getTime()}`,
        date: now.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
        title: `${this.config.dashboard.titlePrefix} - ${titleValue}`,
        description: descriptionValues.filter(Boolean).join(" • "),
        total: estimate.average.total,
        rangeLow: estimate.low.total,
        rangeHigh: estimate.high.total,
        region: `${region.state || "N/A"}${region.zip ? ` • ${region.zip}` : ""}`,
        quote: this.elements.quoteInput?.value ? Number(this.elements.quoteInput.value) : null,
        status: this.contractorQuotes[0]?.statusLabel || "Estimate only",
      };
    }

    createQuoteSummary() {
      const region = this.getRegionContext();
      const contractorName = this.elements.quoteNameInput?.value?.trim() || "Contractor Quote";
      const quoted = this.elements.quoteInput?.value ? Number(this.elements.quoteInput.value) : null;
      const now = new Date();

      return {
        id: `quote-${now.getTime()}`,
        date: now.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
        title: contractorName,
        description: this.elements.quoteNotesInput?.value || "Contractor provided quote",
        total: quoted || 0,
        rangeLow: quoted || 0,
        rangeHigh: quoted || 0,
        region: `${region.state || "N/A"}${region.zip ? ` • ${region.zip}` : ""}`,
        quote: quoted,
        status: this.contractorQuotes[0]?.statusLabel || "Quote",
        type: "quote",
      };
    }

    createProjectPayload(estimate) {
      const now = new Date();
      const selectedValues = this.getSelectedOptions();
      const selectedTexts = this.getSelectedOptionTexts();
      const titleField = this.config.dashboard.titleFieldId;
      const titleSource = this.config.dashboard.titleUsesOptionText ? selectedTexts : selectedValues;
      const titleValue = titleSource[titleField] || "Project";
      const projectType = this.config.dashboard.titlePrefix || toTitleCase(this.config.calculatorId) || "Home Project";
      const notesElement = document.getElementById("notes");
      const optionalNotes = notesElement?.value?.trim() || "";

      return {
        id: `project-${now.getTime()}`,
        projectType,
        projectName: `${projectType} - ${titleValue}`,
        dateCreated: now.toISOString(),
        estimateValues: {
          low: estimate.low.total,
          average: estimate.average.total,
          high: estimate.high.total,
          range: `${formatCurrency(estimate.low.total)} - ${formatCurrency(estimate.high.total)}`,
          total: estimate.average.total,
        },
        costBreakdown: this.config.categories.map((category) => ({
          label: toTitleCase(category),
          value: estimate.average.breakdown[category],
          displayValue: formatCurrency(estimate.average.breakdown[category]),
        })),
        notes: optionalNotes,
        calculatorType: projectType,
        calculatorId: this.config.calculatorId,
        estimateHeading: this.config.dashboard.titlePrefix || "Project estimate",
        estimateTotal: estimate.average.total,
        estimateRange: `Typical range: ${formatCurrency(estimate.low.total)} - ${formatCurrency(estimate.high.total)}`,
        estimateBreakdown: this.config.categories.map((category) => ({
          label: toTitleCase(category),
          value: formatCurrency(estimate.average.breakdown[category]),
        })),
        userNotes: optionalNotes,
        contractorQuotes: this.contractorQuotes,
        formSnapshot: this.getSelectedOptions(),
        app: "HomeEstimateIQ",
        schemaVersion: 1,
        pagePath: windowObject.location.pathname,
        pageQuery: windowObject.location.search,
        savedAt: now.toISOString(),
      };
    }

    resolveProjectsRepository() {
      const globalNamespace = windowObject.HomeEstimateIQ || {};
      if (typeof globalNamespace.resolveProjectsRepository === "function") {
        return globalNamespace.resolveProjectsRepository();
      }

      return {
        async loadProjects() {
          const storageKey = "heq_saved_projects";
          const raw = windowObject.localStorage.getItem(storageKey);
          const current = raw ? JSON.parse(raw) : [];
          return Array.isArray(current) ? current : [];
        },
        async getProjectById(projectId) {
          const projects = await this.loadProjects();
          return projects.find((project) => project.id === projectId) || null;
        },
        async saveProject(projectPayload) {
          const storageKey = "heq_saved_projects";
          const raw = windowObject.localStorage.getItem(storageKey);
          const current = raw ? JSON.parse(raw) : [];
          const list = Array.isArray(current) ? current : [];
          const next = [projectPayload, ...list].slice(0, 50);
          windowObject.localStorage.setItem(storageKey, JSON.stringify(next));
          return projectPayload;
        },
        async updateProjectById(projectId, updater) {
          const storageKey = "heq_saved_projects";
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
            windowObject.localStorage.setItem(storageKey, JSON.stringify(nextProjects));
          }

          return updatedProject;
        },
      };
    }

    renderEstimate() {
      const estimate = this.engine.buildEstimate(this.getSelectedOptions(), this.getRegionContext());
      this.estimateCard.render(estimate);
      this.renderReportNarrative();
      this.renderProjectInsights(estimate);
      this.renderQuoteTable({
        low: estimate.low.total,
        average: estimate.average.total,
        high: estimate.high.total,
      });
      this.printSummary.render(estimate, this.getRegionContext());
      return estimate;
    }

    handleSaveEstimate() {
      const estimate = this.engine.buildEstimate(this.getSelectedOptions(), this.getRegionContext());
      const summary = this.createDashboardSummary(estimate);
      this.dashboardStorage.saveSummary(summary);

      if (this.config.behavior.showSaveEstimateAlert) {
        alert(`Saved estimate: ${summary.title} - ${formatCurrency(summary.total)}`);
      }
    }

    async handleSaveQuote() {
      const contractorName = this.elements.quoteNameInput?.value?.trim() || "";
      const quoteAmount = Number(this.elements.quoteInput?.value || 0);
      const quoteNotes = this.elements.quoteNotesInput?.value?.trim() || "";
      const dateReceived = this.elements.quoteDateInput?.value || "";

      if (!contractorName) {
        alert("Please enter a contractor name.");
        this.elements.quoteNameInput?.focus();
        return;
      }

      if (!Number.isFinite(quoteAmount) || quoteAmount <= 0) {
        alert("Please enter a valid quote amount.");
        this.elements.quoteInput?.focus();
        return;
      }

      const estimateSummary = this.getCurrentEstimateSummary();
      const analysisService = this.getQuoteAnalysisService();
      const analysis = analysisService.analyzeQuote(quoteAmount, estimateSummary);

      const quoteEntry = {
        id: `quote-${Date.now()}`,
        contractorName,
        quoteAmount,
        notes: quoteNotes,
        dateReceived,
        statusKey: analysis.statusKey,
        statusLabel: analysis.statusLabel,
        statusClass: analysis.statusClass,
        differenceFromAverage: analysis.differenceFromAverage,
        recommendation: analysis.recommendation,
      };

      this.contractorQuotes = [quoteEntry, ...this.contractorQuotes].slice(0, 20);
      this.renderQuoteTable(estimateSummary);
      await this.persistQuotesToActiveProject();

      if (this.config.behavior.persistQuoteToDashboard) {
        const summary = this.createQuoteSummary();
        this.dashboardStorage.saveSummary(summary);
      }

      this.elements.quoteInput.value = "";
      this.elements.quoteNameInput.value = "";
      this.elements.quoteNotesInput.value = "";
      if (this.elements.quoteDateInput) {
        this.elements.quoteDateInput.value = "";
      }
    }

    async handleAddToMyHome() {
      const addButton = this.elements.addToMyHomeButton;
      const estimate = this.engine.buildEstimate(this.getSelectedOptions(), this.getRegionContext());
      const payload = this.createProjectPayload(estimate);
      const repository = this.resolveProjectsRepository();

      if (!repository || typeof repository.saveProject !== "function") {
        console.warn("Projects repository is unavailable.");
        return;
      }

      try {
        if (addButton) {
          addButton.disabled = true;
          addButton.textContent = "Adding...";
        }

        await repository.saveProject(payload);
        windowObject.location.href = "dashboard.html";
      } catch (error) {
        console.error("Unable to add project to My Home", error);
        alert("Unable to add this project right now. Please try again.");
      } finally {
        if (addButton) {
          addButton.disabled = false;
          addButton.textContent = "Add To My Home";
        }
      }
    }

    handlePrint() {
      this.renderEstimate();
      windowObject.print();
    }

    handleDownloadPdf() {
      this.renderEstimate();
      this.pdfGeneration.generateCurrentView();
    }

    bindEvents() {
      if (!this.formElement) {
        return;
      }

      Array.from(this.formElement.elements).forEach((element) => {
        if (element.tagName === "SELECT" || element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
          element.addEventListener("input", () => this.renderEstimate());
          element.addEventListener("change", () => this.renderEstimate());
        }
      });

      this.actionButtons.bind();

      this.elements.quoteInput?.addEventListener("input", () => this.renderEstimate());
      this.elements.quoteInput?.addEventListener("change", () => this.renderEstimate());

      this.elements.scopeNextButton?.addEventListener("click", () => this.handleStepNext());
      this.elements.scopeBackButton?.addEventListener("click", () => this.handleStepBack());
      this.navigation.bind();
    }

    async initialize() {
      if (!this.formElement) {
        return;
      }

      await this.loadActiveProjectQuotes();

      this.bindEvents();

      if (this.config.refreshRegionalPricing) {
        try {
          await this.regionalService.refresh(this.pricingApi);
        } catch (error) {
          console.warn("Regional pricing refresh failed", error);
        }
      }

      this.initializeGuidedFlow();
      this.renderEstimate();
    }
  }

  namespace.bootstrapCalculator = function bootstrapCalculator(config) {
    const app = new CalculatorApp(config);
    app.initialize();
    return app;
  };
})(window);
