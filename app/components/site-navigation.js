(function registerSiteNavigation(windowObject) {
  const projectHubs = [
    { id: "bathroom-remodel", label: "Bathroom Remodel", href: "bathroom-remodel.html" },
    { id: "kitchen-remodel", label: "Kitchen Remodel", href: "kitchen-remodel.html" },
    { id: "roof-replacement", label: "Roof Replacement", href: "roof-replacement.html" },
    { id: "deck-builder", label: "Deck Builder", href: "deck-builder.html" },
    { id: "flooring-installation", label: "Flooring Installation", href: "flooring-installation.html" },
  ];

  const projectHubPathToId = {
    "bathroom-remodel.html": "bathroom-remodel",
    "kitchen-remodel.html": "kitchen-remodel",
    "roof-replacement.html": "roof-replacement",
    "deck-builder.html": "deck-builder",
    "flooring-installation.html": "flooring-installation",
  };

  function resolveCurrentRoute() {
    const path = windowObject.location.pathname.split("/").pop() || "index.html";
    const params = new URLSearchParams(windowObject.location.search);
    const calculatorId = params.get("calculator") || "";
    const projectHubId = projectHubPathToId[path] || "";
    const isCalculatorLanding = path === "calculator.html" || path === "all-calculators.html";
    const isCalculatorApp = isCalculatorLanding || path === "dashboard.html" || path === "project-details.html";

    return {
      path,
      calculatorId,
      projectHubId,
      isHome: path === "index.html",
      isMyHome: path === "dashboard.html" || path === "project-details.html",
      isCalculatorApp,
      isCalculatorLanding,
      isAllCalculators: path === "all-calculators.html",
    };
  }

  function renderNavigationMarkup(route) {
    const homeHref = windowObject.location.protocol === "file:" ? "index.html" : "/";
    const hubLinksMarkup = projectHubs
      .map((hub) => {
        const isCurrentHub = route.projectHubId === hub.id;
        return `<a class="heq-nav-dropdown__link${isCurrentHub ? " is-current" : ""}" role="menuitem" href="${hub.href}"${isCurrentHub ? ' aria-current="page"' : ""}>${hub.label}</a>`;
      })
      .join("");

    return `
      <a class="brand" href="${homeHref}" aria-label="Advista home">
        <span class="brand-mark" aria-hidden="true">
          <img class="brand-mark__logo" src="assets/images/Advistra-logo.png" alt="" />
        </span>
        <div>
          <p class="brand-name">Advista Home Remodeling Software</p>
          <p class="brand-tag">Trusted budgeting for home projects</p>
        </div>
      </a>

      <button type="button" class="heq-nav-toggle" aria-expanded="false" aria-controls="site-nav-menu" aria-label="Toggle navigation menu">
        <span></span>
        <span></span>
        <span></span>
      </button>

      <nav class="site-nav" id="site-nav-menu" aria-label="Primary navigation">
        <div class="heq-nav-list">
          <a class="heq-nav-link${route.isHome ? " is-current" : ""}" href="${homeHref}"${route.isHome ? ' aria-current="page"' : ""}>Home</a>
          <div class="heq-nav-item heq-nav-item--dropdown">
            <button type="button" class="heq-nav-link heq-nav-link--button${route.projectHubId ? " is-current" : ""}" aria-expanded="false" aria-controls="project-hub-menu">Project Hubs</button>
            <div class="heq-nav-dropdown" id="project-hub-menu" role="menu">
              ${hubLinksMarkup}
            </div>
          </div>

          <a class="heq-nav-link${route.isCalculatorLanding ? " is-current" : ""}" href="all-calculators.html"${route.isCalculatorLanding ? ' aria-current="page"' : ""}>Calculators</a>
          <a class="heq-nav-link${route.isMyHome ? " is-current" : ""}" href="dashboard.html"${route.isMyHome ? ' aria-current="page"' : ""}>My Projects</a>
        </div>
      </nav>
    `;
  }

  function bindInteractions(headerElement) {
    const toggleButton = headerElement.querySelector(".heq-nav-toggle");
    const navElement = headerElement.querySelector(".site-nav");
    const calculatorsButton = headerElement.querySelector(".heq-nav-link--button");
    const calculatorsDropdown = headerElement.querySelector(".heq-nav-dropdown");
    const dropdownLinks = Array.from(calculatorsDropdown?.querySelectorAll(".heq-nav-dropdown__link") || []);

    if (!toggleButton || !navElement || !calculatorsButton || !calculatorsDropdown) {
      return;
    }

    function setMobileOpen(isOpen) {
      headerElement.classList.toggle("is-nav-open", isOpen);
      toggleButton.setAttribute("aria-expanded", isOpen ? "true" : "false");
    }

    function setCalculatorOpen(isOpen) {
      headerElement.classList.toggle("is-calculator-menu-open", isOpen);
      calculatorsButton.setAttribute("aria-expanded", isOpen ? "true" : "false");
    }

    function focusDropdownLink(index) {
      if (!dropdownLinks.length) {
        return;
      }

      const normalizedIndex = (index + dropdownLinks.length) % dropdownLinks.length;
      dropdownLinks[normalizedIndex].focus();
    }

    toggleButton.addEventListener("click", () => {
      setMobileOpen(!headerElement.classList.contains("is-nav-open"));
    });

    calculatorsButton.addEventListener("click", () => {
      setCalculatorOpen(!headerElement.classList.contains("is-calculator-menu-open"));
    });

    calculatorsButton.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setCalculatorOpen(true);
        focusDropdownLink(0);
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setCalculatorOpen(true);
        focusDropdownLink(dropdownLinks.length - 1);
      }

      if (event.key === "Escape") {
        setCalculatorOpen(false);
      }
    });

    dropdownLinks.forEach((link, index) => {
      link.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          focusDropdownLink(index + 1);
        }

        if (event.key === "ArrowUp") {
          event.preventDefault();
          focusDropdownLink(index - 1);
        }

        if (event.key === "Home") {
          event.preventDefault();
          focusDropdownLink(0);
        }

        if (event.key === "End") {
          event.preventDefault();
          focusDropdownLink(dropdownLinks.length - 1);
        }

        if (event.key === "Escape") {
          event.preventDefault();
          setCalculatorOpen(false);
          calculatorsButton.focus();
        }
      });
    });

    document.addEventListener("click", (event) => {
      const clickedInsideHeader = headerElement.contains(event.target);
      if (!clickedInsideHeader) {
        setMobileOpen(false);
        setCalculatorOpen(false);
      }
    });

    navElement.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) {
        return;
      }

      if (target.matches("a") && !target.classList.contains("heq-nav-link--placeholder")) {
        setMobileOpen(false);
        setCalculatorOpen(false);
      }
    });

    windowObject.addEventListener("resize", () => {
      if (windowObject.innerWidth > 760) {
        setMobileOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setCalculatorOpen(false);
      }
    });
  }

  function initializeNavigation() {
    const headerElement = document.querySelector("[data-site-navigation]");
    if (!headerElement) {
      return;
    }

    const route = resolveCurrentRoute();
    headerElement.innerHTML = renderNavigationMarkup(route);
    bindInteractions(headerElement);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeNavigation);
  } else {
    initializeNavigation();
  }
})(window);
