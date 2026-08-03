(function registerCalculatorPageRenderer(windowObject) {
  const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildSelectOptions(options) {
    return options
      .map((option) => {
        if (typeof option === "string") {
          return `<option>${escapeHtml(option)}</option>`;
        }

        return `<option value="${escapeHtml(option.value)}">${escapeHtml(option.label)}</option>`;
      })
      .join("");
  }

  function buildField(field) {
    const fullWidthClass = field.fullWidth ? " field-row--full" : "";

    if (field.type === "select") {
      return `
        <div class="field-row${fullWidthClass}">
          <label for="${escapeHtml(field.id)}">${escapeHtml(field.label)}</label>
          <select id="${escapeHtml(field.id)}" name="${escapeHtml(field.name || field.id)}">${buildSelectOptions(field.options || [])}</select>
        </div>
      `;
    }

    if (field.type === "textarea") {
      const rows = Number(field.rows) > 0 ? Number(field.rows) : 3;
      return `
        <div class="field-row${fullWidthClass}">
          <label for="${escapeHtml(field.id)}">${escapeHtml(field.label)}</label>
          <textarea id="${escapeHtml(field.id)}" name="${escapeHtml(field.name || field.id)}" rows="${rows}" placeholder="${escapeHtml(field.placeholder || "")}"></textarea>
        </div>
      `;
    }

    return `
      <div class="field-row${fullWidthClass}">
        <label for="${escapeHtml(field.id)}">${escapeHtml(field.label)}</label>
        <input id="${escapeHtml(field.id)}" type="text" name="${escapeHtml(field.name || field.id)}" placeholder="${escapeHtml(field.placeholder || "")}" />
      </div>
    `;
  }

  function buildFormSections(definition) {
    return definition.formSections
      .map((section) => {
        const fields = (section.fields || []).map((field) => buildField(field)).join("");

        return `
          <section class="scope-section">
            <div class="scope-section__header">
              <h3>${escapeHtml(section.title)}</h3>
              <p>${escapeHtml(section.description)}</p>
            </div>
            <div class="field-grid">${fields}</div>
          </section>
        `;
      })
      .join("");
  }

  function buildBreakdownRows(rows, totalRow) {
    const breakdownRows = rows
      .map((row) => `
        <div class="breakdown-row">
          <span>${escapeHtml(row.label)}</span>
          <span id="${escapeHtml(row.valueId)}">${escapeHtml(row.defaultValue || "")}</span>
        </div>
      `)
      .join("");

    const totalMarkup = `
      <div class="breakdown-row total">
        <span>${escapeHtml(totalRow.label)}</span>
        <span id="${escapeHtml(totalRow.valueId)}">${escapeHtml(totalRow.defaultValue || "")}</span>
      </div>
    `;

    return `${breakdownRows}${totalMarkup}`;
  }

  function buildPrintBreakdownRows(rows) {
    return rows
      .map((row) => `
        <div><span>${escapeHtml(row.label)}</span><span id="${escapeHtml(row.printId)}"></span></div>
      `)
      .join("");
  }

  function buildPremiumCta(definition) {
    const cta = definition.premiumCta;
    if (!cta || !cta.href || !cta.label) {
      return "";
    }

    const targetAttributes = cta.openInTop
      ? ' target="_top"'
      : cta.newTab
        ? ' target="_blank" rel="noopener noreferrer"'
        : "";

    return `<a class="btn btn-primary" id="premium-report-button" href="${escapeHtml(cta.href)}"${targetAttributes}>${escapeHtml(cta.label)}</a>`;
  }

  function buildOfferComparisonNote(definition) {
    const cta = definition.premiumCta;
    if (!cta) {
      return "";
    }

    const freeSummary = cta.freeSummary || "Print or save a one-page estimate summary based on your current selections.";
    const premiumSummary = cta.premiumSummary || "Unlock a complete planning report with deeper analysis, budget visuals, and execution tools.";

    return `
      <p class="project-summary-text">
        <strong>Free:</strong> ${escapeHtml(freeSummary)}<br />
        <strong>Premium:</strong> ${escapeHtml(premiumSummary)}
      </p>
    `;
  }

  class CalculatorPageRenderer {
    render(definition) {
      document.title = definition.pageTitle;

      const contentRoot = document.getElementById("calculator-content");
      if (!contentRoot) {
        return;
      }

      const premiumCtaMarkup = buildPremiumCta(definition);
      const offerComparisonNote = buildOfferComparisonNote(definition);

      contentRoot.innerHTML = `
        <section class="hero-section hero-section--trust">
          <div class="hero-copy">
            <p class="eyebrow">HomeEstimateIQ</p>
            <h1>${escapeHtml(definition.hero.heading)}</h1>
            <p class="hero-text">${escapeHtml(definition.hero.text)}</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="#estimate-card">Start a guided estimate</a>
              <a class="btn btn-secondary" href="#project-details">See how the estimate works</a>
            </div>
            <div class="hero-trust-row" aria-label="Trust points">
              <div class="hero-trust-item">Transparent assumptions</div>
              <div class="hero-trust-item">Clear cost breakdowns</div>
              <div class="hero-trust-item">Quote comparison support</div>
            </div>
          </div>
          <div class="hero-visual" aria-hidden="true">
            <div class="hero-card hero-card-top">
              <span class="hero-card-label">${escapeHtml(definition.hero.topCardTitle)}</span>
              <strong>${escapeHtml(definition.hero.topCardHeading)}</strong>
              <p>${escapeHtml(definition.hero.topCardText)}</p>
            </div>
            <div class="hero-card hero-card-bottom">
              <span class="hero-card-label">What comes next</span>
              <ul>
                ${definition.hero.nextSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}
              </ul>
            </div>
          </div>
        </section>

        <section class="calculator-layout">
          <article class="form-card" id="project-details">
            <header class="card-heading scope-card-heading">
              <div>
                <p class="eyebrow">Project Details</p>
                <h2>${escapeHtml(definition.formIntro.title)}</h2>
                <p class="card-description">${escapeHtml(definition.formIntro.description)}</p>
              </div>
              <a class="btn btn-primary scope-card-cta" href="#estimate-card">Estimate overview</a>
            </header>

            <form class="scope-form">${buildFormSections(definition)}</form>
          </article>

          <aside class="estimate-card" id="estimate-card">
            <div class="estimate-header">
              <p class="eyebrow">Estimate Overview</p>
              <h2>${escapeHtml(definition.estimateCard.title)}</h2>
              <p>${escapeHtml(definition.estimateCard.description)}</p>
            </div>
            <div class="report-section estimate-report">
              <div class="report-section__header">
                <p class="estimate-label">Estimated Project Cost</p>
                <span class="confidence-badge" id="confidence-indicator">Confidence: Moderate</span>
              </div>

              <div class="estimate-range-grid" aria-label="Estimated project cost range">
                <article class="estimate-range-card">
                  <p>Low Estimate</p>
                  <strong id="estimate-low">${escapeHtml(definition.estimateCard.lowEstimate || "")}</strong>
                </article>
                <article class="estimate-range-card is-primary">
                  <p>Most Likely Cost</p>
                  <strong id="estimate-average">${escapeHtml(definition.estimateCard.averageEstimate || definition.estimateCard.defaultTotal)}</strong>
                </article>
                <article class="estimate-range-card">
                  <p>High Estimate</p>
                  <strong id="estimate-high">${escapeHtml(definition.estimateCard.highEstimate || "")}</strong>
                </article>
              </div>

              <p class="confidence-note" id="confidence-note">Estimates are based on national averages and your selected project options.</p>
              <p id="estimate-range" class="estimate-range">${escapeHtml(definition.estimateCard.defaultRange)}</p>
              <h1 id="estimate-total" class="estimate-total sr-only">${escapeHtml(definition.estimateCard.defaultTotal)}</h1>
            </div>

            <div class="report-section">
              <div class="report-section__header">
                <h3>Estimated Cost Breakdown</h3>
              </div>
              <div class="breakdown-chip-grid" aria-label="Estimated cost breakdown">
                <article class="breakdown-chip">
                  <span>Materials</span>
                  <strong id="materials-value">-</strong>
                </article>
                <article class="breakdown-chip">
                  <span>Labor</span>
                  <strong id="labor-value">-</strong>
                </article>
                <article class="breakdown-chip">
                  <span>Plumbing</span>
                  <strong id="plumbing-value">-</strong>
                </article>
                <article class="breakdown-chip">
                  <span>Electrical</span>
                  <strong id="electrical-value">-</strong>
                </article>
                <article class="breakdown-chip">
                  <span>Permits &amp; Miscellaneous</span>
                  <strong id="permits-misc-value">Placeholder</strong>
                </article>
              </div>
            </div>

            <div class="report-section">
              <div class="report-section__header">
                <h3>Project Summary</h3>
              </div>
              <p id="project-summary-text" class="project-summary-text">This estimate will be tailored to your project selections as you adjust scope, finishes, and location.</p>
            </div>

            <div class="report-section" id="project-insights-section">
              <div class="report-section__header">
                <h3>Cost Drivers</h3>
              </div>
              <p class="section-supporting-text">What's increasing your estimate?</p>
              <ul class="insight-list insight-list--drivers" id="cost-drivers-list">
                <li class="cost-driver-item"><span>Premium finishes and fixture complexity can raise labor and material costs.</span><strong class="driver-impact">High impact</strong></li>
              </ul>
            </div>

            <div class="report-section">
              <div class="report-section__header">
                <h3>Ways to Save Money</h3>
              </div>
              <ul class="insight-list" id="ways-to-save-list">
                <li>Keep plumbing fixture locations in place to reduce labor and permit scope.</li>
                <li>Use mid-range materials for visible surfaces and upgrade one focal element.</li>
                <li>Bundle fixture and tile purchases to negotiate better pricing.</li>
              </ul>
            </div>

            <div class="report-section">
              <div class="report-section__header">
                <h3>Project Timeline</h3>
              </div>
              <p class="project-insight-highlight" id="insights-timeline">2-4 weeks</p>
              <ol class="timeline-stages" id="timeline-stages-list">
                <li>Planning and design</li>
                <li>Material ordering and scheduling</li>
                <li>Demolition and rough-in work</li>
                <li>Installation and finishing</li>
              </ol>
            </div>

            <div class="report-section">
              <div class="report-section__header">
                <h3>ROI Estimate</h3>
              </div>
              <p class="project-insight-highlight" id="insights-roi">60-70%</p>
              <p class="project-summary-text" id="insights-roi-note">Mid-range bathroom updates typically outperform ultra-premium upgrades on resale recovery.</p>
            </div>

            <div class="report-section">
              <div class="report-section__header">
                <h3>Questions to Ask Contractors</h3>
              </div>
              <ul class="insight-list" id="contractor-questions-list">
                <li>What waterproofing system will you use behind tile and in wet areas?</li>
                <li>How do you handle permit approvals and inspections?</li>
                <li>Which line items are allowances versus fixed-price costs?</li>
              </ul>
            </div>

            <div class="report-section">
              <div class="report-section__header">
                <h3>Planning Checklist</h3>
              </div>
              <ul class="project-checklist" id="planning-checklist">
                <li>Define budget</li>
                <li>Gather inspiration</li>
                <li>Request 3 contractor quotes</li>
                <li>Verify licensing and insurance</li>
                <li>Confirm permit requirements</li>
                <li>Reserve contingency budget</li>
              </ul>
            </div>

            <div class="report-section">
              <div class="report-section__header">
                <h3>Frequently Asked Questions</h3>
              </div>
              <div class="faq-list" id="estimate-faq-list">
                <details>
                  <summary>How accurate is this estimate?</summary>
                  <p>It is a planning estimate based on your selections and regional multipliers. Final costs depend on site conditions and contractor scope.</p>
                </details>
                <details>
                  <summary>Should I budget for contingency?</summary>
                  <p>Yes. A 10-20% contingency is common for hidden conditions, change orders, and material price changes.</p>
                </details>
                <details>
                  <summary>What adds the most cost in a bathroom remodel?</summary>
                  <p>Layout changes, plumbing relocation, premium tile, custom millwork, and specialty fixtures are common cost accelerators.</p>
                </details>
              </div>
            </div>

            <div class="report-section no-print">
              <div class="report-section__header">
                <h3>Next Steps</h3>
              </div>
              <div class="estimate-actions">
                ${premiumCtaMarkup}
                <button type="button" class="btn btn-secondary" id="print-estimate-button">Print / Save PDF (Free)</button>
                <a class="btn btn-secondary" id="start-new-estimate-button" href="all-calculators.html">Start New Estimate</a>
              </div>
              ${offerComparisonNote}
            </div>

            <div class="report-section">
              <div class="report-section__header">
                <h3>Helpful Tips</h3>
              </div>
              <ul class="helpful-tips" id="helpful-tips-list">
                <li>Get at least three contractor quotes before committing.</li>
                <li>Budget 10-20% for unexpected conditions and scope changes.</li>
                <li>Review materials lead times early to avoid schedule delays.</li>
              </ul>
            </div>

            <div class="report-section">
              <p class="estimate-disclaimer">${escapeHtml(definition.estimateCard.disclaimer)}</p>
              <p class="estimate-disclaimer">This estimate is intended as a planning tool. Actual costs vary based on location, contractor availability, site conditions, and material pricing at the time of construction.</p>
            </div>
          </aside>
        </section>

        <section class="quote-section">
          <header class="section-heading">
            <p class="eyebrow">Contractor Quote Comparison</p>
            <h2>Compare Contractor Quotes</h2>
          </header>
          <div class="quote-layout">
            <article class="quote-input-card">
              <header class="card-heading">
                <p class="eyebrow">Quote Entry</p>
                <h3>Add a contractor quote</h3>
              </header>
              <p class="quote-instruction">Add multiple quotes to compare each proposal against your estimated range.</p>
              <form id="quote-form">
                <div class="field-row">
                  <label for="contractor-name">Contractor name</label>
                  <input id="contractor-name" type="text" name="contractor-name" placeholder="Enter contractor name" />
                </div>
                <div class="field-row">
                  <label for="quoted-price">Quoted price</label>
                  <input id="quoted-price" type="number" name="quoted-price" placeholder="${escapeHtml(definition.quoteSection.quotedPlaceholder)}" min="0" />
                </div>
                <div class="field-row">
                  <label for="quote-date-received">Date received</label>
                  <input id="quote-date-received" type="date" name="quote-date-received" />
                </div>
                <div class="field-row">
                  <label for="quote-notes">Notes</label>
                  <input id="quote-notes" type="text" name="quote-notes" placeholder="Optional notes or comments" />
                </div>
                <div class="field-row quote-actions">
                  <button type="button" id="save-quote-button" class="btn btn-primary">Add Quote</button>
                </div>
              </form>
            </article>

            <article class="quote-summary-card">
              <header class="card-heading">
                <p class="eyebrow">Comparison Table</p>
                <h3>Quote analysis</h3>
              </header>
              <div class="summary-grid quote-summary-grid">
                <div class="summary-item">
                  <span class="summary-label">Expected range</span>
                  <strong id="quote-expected-range">${escapeHtml(definition.estimateCard.defaultRange)}</strong>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Average estimate</span>
                  <strong id="estimate-value">${escapeHtml(definition.estimateCard.defaultTotal)}</strong>
                </div>
              </div>

              <div class="quote-table-wrap" role="region" aria-label="Contractor quote comparison table">
                <table class="quote-table">
                  <thead>
                    <tr>
                      <th>Contractor</th>
                      <th>Quote</th>
                      <th>Difference from Average Estimate</th>
                      <th>Status</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody id="quote-table-body">
                    <tr>
                      <td colspan="5" class="quote-table-empty">No contractor quotes added yet.</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="quote-status-row">
                <p class="quote-status-note" id="quote-recommendation">Add a quote to generate a recommendation.</p>
              </div>
            </article>
          </div>
        </section>

        <section class="print-estimate print-only" aria-label="Printable estimate summary">
          <div class="print-header">
            <div class="print-branding">
              <span class="brand-mark">HE</span>
              <div>
                <p class="brand-name">HomeEstimateIQ</p>
                <p class="brand-tag">${escapeHtml(definition.printTag)}</p>
              </div>
            </div>
            <div class="print-meta">
              <p><strong>Date:</strong> <span id="print-date"></span></p>
              <p><strong>Location:</strong> <span id="print-location"></span></p>
            </div>
          </div>

          <div class="print-section">
            <h3>Selections</h3>
            <div id="print-selections" class="print-selection-list"></div>
          </div>

          <div class="print-section">
            <h3>Price range</h3>
            <p class="print-price-range" id="print-price-range"></p>
          </div>

          <div class="print-section">
            <h3>Cost breakdown</h3>
            <div class="print-breakdown">
              ${buildPrintBreakdownRows(definition.breakdownRows)}
              <div class="print-breakdown-total"><span>Total</span><strong id="print-total"></strong></div>
            </div>
          </div>

          <p class="print-disclaimer">Disclaimer: This estimate is intended for planning purposes only and does not constitute a binding quote. Actual costs may vary based on site conditions, material selections, permit requirements, and contractor pricing.</p>
        </section>
      `;
    }
  }

  namespace.components = namespace.components || {};
  namespace.components.CalculatorPageRenderer = CalculatorPageRenderer;
})(window);
