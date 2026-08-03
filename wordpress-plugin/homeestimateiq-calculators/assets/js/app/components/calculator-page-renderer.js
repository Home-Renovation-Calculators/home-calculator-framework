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
    const helpId = `${escapeHtml(field.id)}-help`;
    const helperMarkup = field.helpText
      ? `<p class="field-help" id="${helpId}">${escapeHtml(field.helpText)}</p>`
      : "";
    const describedByAttr = field.helpText ? ` aria-describedby="${helpId}"` : "";

    if (field.type === "select") {
      return `
        <div class="field-row${fullWidthClass}">
          <label for="${escapeHtml(field.id)}">${escapeHtml(field.label)}</label>
          <select id="${escapeHtml(field.id)}" name="${escapeHtml(field.name || field.id)}"${describedByAttr}>${buildSelectOptions(field.options || [])}</select>
          ${helperMarkup}
        </div>
      `;
    }

    if (field.type === "textarea") {
      const rows = Number(field.rows) > 0 ? Number(field.rows) : 3;
      return `
        <div class="field-row${fullWidthClass}">
          <label for="${escapeHtml(field.id)}">${escapeHtml(field.label)}</label>
          <textarea id="${escapeHtml(field.id)}" name="${escapeHtml(field.name || field.id)}" rows="${rows}" placeholder="${escapeHtml(field.placeholder || "")}"${describedByAttr}></textarea>
          ${helperMarkup}
        </div>
      `;
    }

    return `
      <div class="field-row${fullWidthClass}">
        <label for="${escapeHtml(field.id)}">${escapeHtml(field.label)}</label>
        <input id="${escapeHtml(field.id)}" type="text" name="${escapeHtml(field.name || field.id)}" placeholder="${escapeHtml(field.placeholder || "")}"${describedByAttr} />
        ${helperMarkup}
      </div>
    `;
  }

  function buildFormSections(definition) {
    const totalSteps = (definition.formSections || []).length;
    return definition.formSections
      .map((section, index) => {
        const fields = (section.fields || []).map((field) => buildField(field)).join("");
        const stepNumber = index + 1;
        const whyMatters = section.whyMatters || section.description || "";

        return `
          <section class="scope-section" data-step-index="${stepNumber}" data-step-title="${escapeHtml(section.title)}" ${index === 0 ? "" : "hidden"}>
            <div class="scope-section__header">
              <p class="scope-step-kicker">Step ${stepNumber} of ${totalSteps}</p>
              <h3>${escapeHtml(section.title)}</h3>
              <p>${escapeHtml(section.description)}</p>
              ${whyMatters ? `<p class="scope-why"><strong>Why this matters:</strong> ${escapeHtml(whyMatters)}</p>` : ""}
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
      const estimateHowItWorksHref = windowObject.location.protocol === "file:"
        ? `estimate-process.html?calculator=${encodeURIComponent(definition.id)}`
        : `/heiq/estimate-process.html?calculator=${encodeURIComponent(definition.id)}`;

      contentRoot.innerHTML = `
        <section class="hero-section hero-section--trust">
          <div class="hero-copy">
            <p class="eyebrow">Advista Home Remodeling Software</p>
            <h1>${escapeHtml(definition.hero.heading)}</h1>
            <p class="hero-text">${escapeHtml(definition.hero.text)}</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="#estimate-card">Start a guided estimate</a>
              <a class="btn btn-secondary" href="${estimateHowItWorksHref}" target="_blank" rel="noopener noreferrer">See how the estimate works</a>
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

            <section class="guided-progress" aria-label="Estimate progress">
              <div class="guided-progress__topline">
                <span class="guided-progress__step" id="guided-step-count">Step 1 of ${(definition.formSections || []).length}</span>
                <span class="guided-progress__percent" id="guided-step-percent">0% complete</span>
              </div>
              <div class="guided-progress__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-labelledby="guided-step-percent">
                <span class="guided-progress__fill" id="guided-progress-fill" style="width: 0%"></span>
              </div>
              <div class="guided-progress__meta">
                <strong id="guided-step-section">Getting started</strong>
                <span id="guided-step-eta">About 6 min remaining</span>
              </div>
            </section>

            <form class="scope-form" id="guided-scope-form">
              ${buildFormSections(definition)}
              <div class="scope-nav no-print" aria-label="Step navigation">
                <button type="button" class="btn btn-secondary" id="scope-back-button">Back</button>
                <button type="button" class="btn btn-primary" id="scope-next-button">Next</button>
              </div>
            </form>
          </article>

          <aside class="estimate-card" id="estimate-card">
            <div class="estimate-header">
              <p class="eyebrow">Estimate Overview</p>
              <h2>${escapeHtml(definition.estimateCard.title)}</h2>
              <p>${escapeHtml(definition.estimateCard.description)}</p>
            </div>

            <section class="advisor-section advisor-section--snapshot">
              <div class="advisor-snapshot-main">
                <p class="estimate-label">Most Likely Cost</p>
                <h1 id="estimate-total" class="estimate-total">${escapeHtml(definition.estimateCard.defaultTotal)}</h1>
                <p id="estimate-range" class="estimate-range">${escapeHtml(definition.estimateCard.defaultRange)}</p>
              </div>
              <div class="advisor-snapshot-meta">
                <span class="confidence-badge" id="confidence-indicator">Confidence: Moderate</span>
                <p class="confidence-note" id="confidence-note">Estimates are based on national averages and your selected project options.</p>
              </div>
              <div class="estimate-range-grid" aria-label="Estimated project cost range">
                <article class="estimate-range-card">
                  <p>Low Estimate</p>
                  <strong id="estimate-low">${escapeHtml(definition.estimateCard.lowEstimate || "")}</strong>
                  <small id="estimate-low-assumption">Assumes layout stays mostly in place and value-focused material choices.</small>
                </article>
                <article class="estimate-range-card is-primary">
                  <p>Most Likely Cost</p>
                  <strong id="estimate-average">${escapeHtml(definition.estimateCard.averageEstimate || definition.estimateCard.defaultTotal)}</strong>
                  <small id="estimate-average-assumption">Assumes standard finish choices with typical labor productivity for your area.</small>
                </article>
                <article class="estimate-range-card">
                  <p>High Estimate</p>
                  <strong id="estimate-high">${escapeHtml(definition.estimateCard.highEstimate || "")}</strong>
                  <small id="estimate-high-assumption">Assumes premium finishes, added coordination, and higher installation complexity.</small>
                </article>
              </div>
              <p class="project-summary-text" id="regional-pricing-source">Regional basis: state averages (ZIP-level data applied where available).</p>
              <p class="project-summary-text" id="zip-fallback-message">ZIP-level pricing data is used when available; fallback sources are shown when needed.</p>

              <div class="report-section__header" style="margin-top: 1rem;">
                <h3>Assumptions Breakdown</h3>
              </div>
              <ul class="insight-list" id="assumption-breakdown-list">
                <li>Range assumes your selected scope remains stable through contractor selection.</li>
                <li>Permit timing and inspection sequencing may affect labor and schedule costs.</li>
                <li>Allowance selections can move final price when model numbers are not locked.</li>
              </ul>
            </section>

            <section class="advisor-section">
              <div class="report-section__header">
                <h3>Financial Breakdown</h3>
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
              <div class="report-section__header" style="margin-top: 1rem;">
                <h3>Typical Cost Drivers</h3>
              </div>
              <ul class="insight-list insight-list--drivers" id="cost-driver-breakdown-list">
                <li class="cost-driver-item"><span>Labor often drives the largest share in most bathroom remodels.</span><strong class="driver-impact">Typical 35%</strong></li>
                <li class="cost-driver-item"><span>Tile and surface finishes commonly shape material spend.</span><strong class="driver-impact">Typical 20%</strong></li>
                <li class="cost-driver-item"><span>Plumbing complexity changes quickly when fixtures move.</span><strong class="driver-impact">Typical 15%</strong></li>
                <li class="cost-driver-item"><span>Fixture package quality can shift total spend significantly.</span><strong class="driver-impact">Typical 12%</strong></li>
              </ul>
            </section>

            <section class="advisor-section">
              <div class="report-section__header">
                <h3>Project Summary</h3>
              </div>
              <p id="project-summary-text" class="project-summary-text">This estimate will be tailored to your project selections as you adjust scope, finishes, and location.</p>
            </section>

            <section class="advisor-grid-two">
              <div class="advisor-section" id="project-insights-section">
                <div class="report-section__header">
                  <h3>Cost Drivers</h3>
                </div>
                <p class="section-supporting-text">What is increasing your estimate?</p>
                <ul class="insight-list insight-list--drivers" id="cost-drivers-list">
                  <li class="cost-driver-item"><span>Premium finishes and fixture complexity can raise labor and material costs.</span><strong class="driver-impact">High impact</strong></li>
                </ul>
              </div>

              <div class="advisor-section">
                <div class="report-section__header">
                  <h3>Savings Opportunities</h3>
                </div>
                <ul class="insight-list" id="ways-to-save-list">
                  <li>Keep plumbing fixture locations in place to reduce labor and permit scope.</li>
                  <li>Use mid-range materials for visible surfaces and upgrade one focal element.</li>
                  <li>Bundle fixture and tile purchases to negotiate better pricing.</li>
                </ul>
              </div>
            </section>

            <section class="advisor-grid-two">
              <div class="advisor-section">
                <div class="report-section__header">
                  <h3>Timeline Outlook</h3>
                </div>
                <p class="project-insight-highlight" id="insights-timeline">2-4 weeks</p>
                <ol class="timeline-stages" id="timeline-stages-list">
                  <li>Planning and design</li>
                  <li>Material ordering and scheduling</li>
                  <li>Demolition and rough-in work</li>
                  <li>Installation and finishing</li>
                </ol>
              </div>

              <div class="advisor-section">
                <div class="report-section__header">
                  <h3>Value Outlook (ROI)</h3>
                </div>
                <p class="project-insight-highlight" id="insights-roi">60-70%</p>
                <p class="project-summary-text" id="insights-roi-note">Mid-range bathroom updates typically outperform ultra-premium upgrades on resale recovery.</p>
              </div>
            </section>

            <section class="advisor-grid-two">
              <div class="advisor-section">
                <div class="report-section__header">
                  <h3>Contractor Questions</h3>
                </div>
                <ul class="insight-list" id="contractor-questions-list">
                  <li>What waterproofing system will you use behind tile and in wet areas?</li>
                  <li>How do you handle permit approvals and inspections?</li>
                  <li>Which line items are allowances versus fixed-price costs?</li>
                </ul>
              </div>

              <div class="advisor-section">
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
            </section>

            <section class="advisor-section" id="homeowner-protection-section">
              <div class="report-section__header">
                <h3>Homeowner Protection Snapshot</h3>
              </div>
              <p class="project-summary-text" id="protection-summary-text">Use these controls to protect your budget before signing and before releasing major payments.</p>

              <div class="estimate-range-grid" aria-label="Protection risk summary">
                <article class="estimate-range-card">
                  <p>Allowance Risk</p>
                  <strong id="protection-allowance-risk">Moderate</strong>
                  <small>How likely allowances are to raise final price.</small>
                </article>
                <article class="estimate-range-card is-primary">
                  <p>Change-Order Risk</p>
                  <strong id="protection-change-risk">Moderate</strong>
                  <small>How likely unplanned scope changes raise total cost.</small>
                </article>
                <article class="estimate-range-card">
                  <p>Suggested Holdback</p>
                  <strong id="protection-holdback">10%</strong>
                  <small>Retain until punch list and closeout documents are complete.</small>
                </article>
              </div>

              <section class="advisor-grid-two" aria-label="Contract protection checklists">
                <div class="advisor-section">
                  <div class="report-section__header">
                    <h3>Contractor Legitimacy Checklist</h3>
                  </div>
                  <ul class="project-checklist" id="protection-legitimacy-list">
                    <li>Verify active license and insurance.</li>
                  </ul>
                </div>

                <div class="advisor-section">
                  <div class="report-section__header">
                    <h3>Payment Schedule Guidance</h3>
                  </div>
                  <ul class="project-checklist" id="protection-payment-list">
                    <li>Tie payments to completed milestones, not dates.</li>
                  </ul>
                </div>
              </section>

              <div class="quote-table-wrap" role="region" aria-label="Bid normalization table">
                <table class="quote-table">
                  <thead>
                    <tr>
                      <th>Bid Line Item</th>
                      <th>Contractor A</th>
                      <th>Contractor B</th>
                      <th>Contractor C</th>
                      <th>How To Normalize</th>
                    </tr>
                  </thead>
                  <tbody id="protection-bid-normalization-body">
                    <tr>
                      <td>Waterproofing system</td>
                      <td>Specify</td>
                      <td>Specify</td>
                      <td>Specify</td>
                      <td>Require same method and material scope before comparing totals.</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <section class="advisor-grid-two" aria-label="Allowances and change orders guidance">
                <div class="advisor-section">
                  <div class="report-section__header">
                    <h3>Plain-English Definitions</h3>
                  </div>
                  <div class="faq-list" id="protection-definitions-list">
                    <details>
                      <summary>Allowance</summary>
                      <p>A placeholder amount for a not-yet-selected item.</p>
                    </details>
                  </div>
                </div>

                <div class="advisor-section">
                  <div class="report-section__header">
                    <h3>Change Order Rules</h3>
                  </div>
                  <ul class="insight-list" id="protection-change-order-list">
                    <li>Accept only signed changes with full cost and schedule impact.</li>
                  </ul>
                </div>
              </section>

              <section class="advisor-grid-two" aria-label="Permit and closeout guidance">
                <div class="advisor-section">
                  <div class="report-section__header">
                    <h3>Permit and Inspection Reminders</h3>
                  </div>
                  <ul class="insight-list" id="protection-permit-list">
                    <li>Confirm permit ownership in writing before signing.</li>
                  </ul>
                </div>

                <div class="advisor-section">
                  <div class="report-section__header">
                    <h3>Before Final Payment</h3>
                  </div>
                  <ul class="project-checklist" id="protection-final-payment-list">
                    <li>Complete and sign punch list.</li>
                  </ul>
                </div>
              </section>

              <div class="advisor-grid-two" aria-label="Risk warnings and required actions">
                <div class="advisor-section">
                  <div class="report-section__header">
                    <h3>Red Flags</h3>
                  </div>
                  <ul class="insight-list insight-list--drivers" id="protection-red-flags-list">
                    <li class="cost-driver-item"><span>Vague scope language without line-item detail.</span><strong class="driver-impact">High risk</strong></li>
                  </ul>
                </div>

                <div class="advisor-section">
                  <div class="report-section__header">
                    <h3>Must-Do Actions Before Deposit</h3>
                  </div>
                  <ul class="project-checklist" id="protection-deposit-actions-list">
                    <li>Lock allowances with model numbers and markup rules.</li>
                  </ul>
                </div>
              </div>
            </section>

            <section class="advisor-section">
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
            </section>

            <section class="advisor-section no-print">
              <div class="report-section__header">
                <h3>Recommended Next Actions</h3>
              </div>
              <div class="estimate-actions">
                ${premiumCtaMarkup}
                <button type="button" class="btn btn-secondary" id="print-estimate-button">Print / Save PDF (Free)</button>
                <a class="btn btn-secondary" id="start-new-estimate-button" href="all-calculators.html">Start New Estimate</a>
              </div>
              ${offerComparisonNote}
            </section>

            <section class="advisor-section">
              <div class="report-section__header">
                <h3>Helpful Tips</h3>
              </div>
              <ul class="helpful-tips" id="helpful-tips-list">
                <li>Get at least three contractor quotes before committing.</li>
                <li>Budget 10-20% for unexpected conditions and scope changes.</li>
                <li>Review materials lead times early to avoid schedule delays.</li>
              </ul>
            </section>

            <section class="advisor-section">
              <p class="estimate-disclaimer">${escapeHtml(definition.estimateCard.disclaimer)}</p>
              <p class="estimate-disclaimer">This estimate is intended as a planning tool. Actual costs vary based on location, contractor availability, site conditions, and material pricing at the time of construction.</p>
            </section>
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
                <p class="brand-name">${escapeHtml(definition.brandName || "HomeEstimateIQ")}</p>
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
