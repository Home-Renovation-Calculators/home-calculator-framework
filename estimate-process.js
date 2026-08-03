(function registerEstimateProcessPage(windowObject) {
  const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});
  const definitions = namespace.calculatorDefinitions || {};

  function getCalculatorId() {
    const params = new URLSearchParams(windowObject.location.search);
    return params.get("calculator") || "bathroom-remodel";
  }

  function findDefinition(calculatorId) {
    return definitions[calculatorId] || definitions["bathroom-remodel"] || null;
  }

  function getSectionLabels(definition) {
    const sections = Array.isArray(definition?.formSections) ? definition.formSections : [];

    return sections
      .map((section) => String(section?.title || "").trim())
      .filter(Boolean)
      .slice(0, 6);
  }

  function renderSectionList(sectionLabels) {
    if (!sectionLabels.length) {
      return ["Project scope inputs"];
    }

    return sectionLabels;
  }

  function initializePage() {
    const titleElement = document.getElementById("process-title");
    const subtitleElement = document.getElementById("process-subtitle");
    const sectionsListElement = document.getElementById("process-sections-list");
    const returnLink = document.getElementById("process-return-link");

    if (!titleElement || !subtitleElement || !sectionsListElement || !returnLink) {
      return;
    }

    const calculatorId = getCalculatorId();
    const definition = findDefinition(calculatorId);

    if (!definition) {
      return;
    }

    const calculatorTitle = definition.formIntro?.title || "Project estimate";
    titleElement.textContent = `How your ${calculatorTitle.toLowerCase()} estimate is built`;
    subtitleElement.textContent = "This workflow shows how your selections are translated into a planning estimate and range.";

    const sectionLabels = renderSectionList(getSectionLabels(definition));
    sectionsListElement.innerHTML = sectionLabels
      .map((label) => `<li>${label}</li>`)
      .join("");

    returnLink.setAttribute("href", `cost-calculator.html?calculator=${encodeURIComponent(definition.id)}`);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePage);
  } else {
    initializePage();
  }
})(window);
