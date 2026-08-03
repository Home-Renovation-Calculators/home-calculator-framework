(function bootstrapWordPressCalculator(windowObject) {
  const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});
  const definitions = namespace.calculatorDefinitions || {};
  const templates = namespace.pricingTemplates || {};
  const rendererClass = namespace.components?.CalculatorPageRenderer;

  function renderMessage(title, message) {
    const contentRoot = document.getElementById("calculator-content");
    if (!contentRoot) {
      return;
    }

    contentRoot.innerHTML = `
      <section class="section-card" style="margin-top: 2rem;">
        <h2>${title}</h2>
        <p>${message}</p>
      </section>
    `;
  }

  function getCalculatorId() {
    const params = new URLSearchParams(windowObject.location.search);
    const rawId = windowObject.HEIQ_CALCULATOR_ID || params.get("calculator") || "bathroom-remodel";
    const normalized = String(rawId || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/_/g, "-");

    const aliases = {
      bathroom: "bathroom-remodel",
      "bathroom-remodel": "bathroom-remodel",
      kitchen: "kitchen-remodel",
      "kitchen-remodel": "kitchen-remodel",
      roof: "roof-replacement",
      roofing: "roof-replacement",
      "roof-replacement": "roof-replacement",
      deck: "deck-builder",
      "deck-builder": "deck-builder",
      flooring: "flooring-installation",
      "flooring-installation": "flooring-installation",
    };

    return aliases[normalized] || normalized;
  }

  function showFallback() {
    renderMessage("Calculator not found", "The requested calculator configuration is unavailable.");
  }

  function initializeCalculator() {
    try {
    const requestedId = getCalculatorId();
    const calculatorId = definitions[requestedId]
      ? requestedId
      : definitions["bathroom-remodel"]
        ? "bathroom-remodel"
        : Object.keys(definitions)[0];
    const definition = calculatorId ? definitions[calculatorId] : null;

    if (!definition || typeof rendererClass !== "function") {
      showFallback();
      return;
    }

    const renderer = new rendererClass();
    renderer.render(definition);

    const template = templates[definition.templateKey];
    if (!template || typeof namespace.bootstrapCalculator !== "function") {
      renderMessage("Calculator failed to load", "Runtime dependencies are missing. Check browser console for HomeEstimateIQ errors.");
      console.error("[HomeEstimateIQ] Runtime dependencies are missing.", {
        hasTemplate: Boolean(template),
        hasBootstrapCalculator: typeof namespace.bootstrapCalculator === "function",
        calculatorId,
      });
      return;
    }

    namespace.bootstrapCalculator({
      calculatorId: definition.bootstrap.calculatorId,
      pricingConfig: template.pricingConfig,
      regionalPricingConfig: template.regionalPricingConfig,
      pricingApiBaseUrl: template.pricingApiBaseUrl,
      refreshRegionalPricing: template.refreshRegionalPricing,
      categories: template.pricingConfig.categories,
      breakdownElementIds: definition.bootstrap.breakdownElementIds,
      printBreakdownElementIds: definition.bootstrap.printBreakdownElementIds,
      selectionSummaryFields: definition.bootstrap.selectionSummaryFields,
      dashboard: definition.bootstrap.dashboard,
      quoteMode: definition.bootstrap.quoteMode,
      behavior: definition.bootstrap.behavior,
    });
    } catch (error) {
      renderMessage("Calculator failed to load", "A JavaScript error occurred. Open browser console to see the HomeEstimateIQ error details.");
      console.error("[HomeEstimateIQ] Bootstrap error", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeCalculator, { once: true });
  } else {
    initializeCalculator();
  }
})(window);
