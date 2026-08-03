(function bootstrapConfigDrivenCalculatorPage(windowObject) {
  const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});
  const definitions = namespace.calculatorDefinitions || {};
  const templates = namespace.pricingTemplates || {};
  const rendererClass = namespace.components?.CalculatorPageRenderer;

  function getCalculatorId() {
    const params = new URLSearchParams(windowObject.location.search);
    const fromQuery = params.get("calculator");
    if (fromQuery) {
      return fromQuery;
    }

    return "bathroom-remodel";
  }

  function showFallback() {
    const contentRoot = document.getElementById("calculator-content");
    if (!contentRoot) {
      return;
    }

    contentRoot.innerHTML = `
      <section class="section-card" style="margin-top: 2rem;">
        <h2>Calculator not found</h2>
        <p>The requested calculator configuration is unavailable.</p>
        <a class="btn btn-primary" href="index.html">Back to Home</a>
      </section>
    `;
  }

  const calculatorId = getCalculatorId();
  const definition = definitions[calculatorId];

  if (!definition || typeof rendererClass !== "function") {
    showFallback();
    return;
  }

  const renderer = new rendererClass();
  renderer.render(definition);

  if (definition.footerText) {
    const footerCopy = document.querySelector(".site-footer p");
    if (footerCopy) {
      footerCopy.textContent = definition.footerText;
    }
  }

  const template = templates[definition.templateKey];
  if (!template || typeof namespace.bootstrapCalculator !== "function") {
    console.error("Calculator runtime dependencies are missing.");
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
})(window);
