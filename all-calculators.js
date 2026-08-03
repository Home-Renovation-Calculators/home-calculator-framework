(function initializeAllCalculatorsPage(windowObject) {
  const activeCalculators = [
    {
      title: "Bathroom Remodel",
      description: "Estimate bathroom renovation costs for fixtures, finishes, and full project scope.",
      href: "calculator.html?calculator=bathroom-remodel",
      icon: "bathroom",
    },
    {
      title: "Kitchen Remodel",
      description: "Plan cabinets, surfaces, appliances, and labor costs for kitchen projects.",
      href: "calculator.html?calculator=kitchen-remodel",
      icon: "kitchen",
    },
    {
      title: "Roof Replacement",
      description: "Compare roofing material, scope, and installation cost scenarios with confidence.",
      href: "calculator.html?calculator=roof-replacement",
      icon: "roof",
    },
    {
      title: "Deck Builder",
      description: "Calculate deck build costs across layout, materials, and site conditions.",
      href: "calculator.html?calculator=deck-builder",
      icon: "deck",
    },
    {
      title: "Flooring Installation",
      description: "Estimate flooring project budgets including prep, materials, and installation.",
      href: "calculator.html?calculator=flooring-installation",
      icon: "flooring",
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

  function getIconMarkup(iconName) {
    const icons = {
      bathroom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16"></path><path d="M6 8v7a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V8"></path><path d="M8 8V6a2 2 0 1 1 4 0v2"></path></svg>',
      kitchen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14v16H5z"></path><path d="M9 8h6"></path><path d="M9 12h6"></path><path d="M9 16h4"></path></svg>',
      roof: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"></path><path d="M5 10.5V20h14v-9.5"></path></svg>',
      deck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18h16"></path><path d="M7 18V8"></path><path d="M12 18V6"></path><path d="M17 18V10"></path></svg>',
      flooring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16"></path><path d="M4 12h16"></path><path d="M4 18h16"></path><path d="M8 6v12"></path><path d="M16 6v12"></path></svg>',
      window: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"></rect><path d="M12 4v16"></path><path d="M4 12h16"></path></svg>',
      hvac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M12 3v3"></path><path d="M12 18v3"></path><path d="M3 12h3"></path><path d="M18 12h3"></path></svg>',
      siding: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16"></path><path d="M4 10h16"></path><path d="M4 14h16"></path><path d="M4 18h16"></path></svg>',
      electrical: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L6 13h5l-1 9 7-11h-5z"></path></svg>',
      plumbing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4v6a4 4 0 0 0 8 0V4"></path><path d="M12 14v6"></path></svg>',
      concrete: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="12" rx="2"></rect><path d="M8 10h8"></path><path d="M8 14h6"></path></svg>',
      fence: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V8"></path><path d="M10 20V6"></path><path d="M16 20V8"></path><path d="M20 20V6"></path><path d="M4 12h16"></path></svg>',
      driveway: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"></path><path d="M7 20l3-12h4l3 12"></path></svg>',
      landscape: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V9"></path><path d="M8 13c0-2 1.8-4 4-4s4 2 4 4"></path><path d="M6 21h12"></path></svg>',
    };

    return icons[iconName] || icons.landscape;
  }

  function renderActiveCalculators() {
    const container = document.getElementById("all-calculators-grid");
    if (!container) {
      return;
    }

    container.innerHTML = activeCalculators
      .map((calculator) => `
        <article class="all-calculator-card">
          <div class="all-calculator-card__icon" aria-hidden="true">${getIconMarkup(calculator.icon)}</div>
          <h4>${escapeHtml(calculator.title)}</h4>
          <p>${escapeHtml(calculator.description)}</p>
          <a class="btn btn-secondary" href="${escapeHtml(calculator.href)}">Launch Calculator</a>
        </article>
      `)
      .join("");
  }

  function initialize() {
    renderActiveCalculators();
  }

  windowObject.addEventListener("DOMContentLoaded", initialize);
})(window);
