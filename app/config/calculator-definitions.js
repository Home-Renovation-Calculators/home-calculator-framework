(function registerCalculatorDefinitions(windowObject) {
  const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});

  const stateOptions = [
    { value: "AL", label: "Alabama" },
    { value: "AK", label: "Alaska" },
    { value: "AZ", label: "Arizona" },
    { value: "AR", label: "Arkansas" },
    { value: "CA", label: "California" },
    { value: "CO", label: "Colorado" },
    { value: "CT", label: "Connecticut" },
    { value: "DE", label: "Delaware" },
    { value: "FL", label: "Florida" },
    { value: "GA", label: "Georgia" },
    { value: "HI", label: "Hawaii" },
    { value: "ID", label: "Idaho" },
    { value: "IL", label: "Illinois" },
    { value: "IN", label: "Indiana" },
    { value: "IA", label: "Iowa" },
    { value: "KS", label: "Kansas" },
    { value: "KY", label: "Kentucky" },
    { value: "LA", label: "Louisiana" },
    { value: "ME", label: "Maine" },
    { value: "MD", label: "Maryland" },
    { value: "MA", label: "Massachusetts" },
    { value: "MI", label: "Michigan" },
    { value: "MN", label: "Minnesota" },
    { value: "MS", label: "Mississippi" },
    { value: "MO", label: "Missouri" },
    { value: "MT", label: "Montana" },
    { value: "NE", label: "Nebraska" },
    { value: "NV", label: "Nevada" },
    { value: "NH", label: "New Hampshire" },
    { value: "NJ", label: "New Jersey" },
    { value: "NM", label: "New Mexico" },
    { value: "NY", label: "New York" },
    { value: "NC", label: "North Carolina" },
    { value: "ND", label: "North Dakota" },
    { value: "OH", label: "Ohio" },
    { value: "OK", label: "Oklahoma" },
    { value: "OR", label: "Oregon" },
    { value: "PA", label: "Pennsylvania" },
    { value: "RI", label: "Rhode Island" },
    { value: "SC", label: "South Carolina" },
    { value: "SD", label: "South Dakota" },
    { value: "TN", label: "Tennessee" },
    { value: "TX", label: "Texas" },
    { value: "UT", label: "Utah" },
    { value: "VT", label: "Vermont" },
    { value: "VA", label: "Virginia" },
    { value: "WA", label: "Washington" },
    { value: "WV", label: "West Virginia" },
    { value: "WI", label: "Wisconsin" },
    { value: "WY", label: "Wyoming" },
  ];

  function baseKitchenLikeConfig(calculatorId, titlePrefix, summaryLabels) {
    return {
      calculatorId,
      quoteMode: "standard",
      behavior: {
        showSaveEstimateAlert: false,
        persistQuoteToDashboard: false,
        showSaveQuoteAlert: false,
      },
      breakdownElementIds: {
        materials: "materials-value",
        labor: "labor-value",
        plumbing: "plumbing-value",
        electrical: "electrical-value",
        demolition: "demolition-value",
        total: "total-value",
      },
      printBreakdownElementIds: {
        materials: "print-materials",
        labor: "print-labor",
        plumbing: "print-plumbing",
        electrical: "print-electrical",
        demolition: "print-demolition",
      },
      selectionSummaryFields: summaryLabels,
      dashboard: {
        titlePrefix,
        titleFieldId: "kitchen-size",
        titleUsesOptionText: true,
        descriptionFieldIds: ["layout", "cabinets", "countertops"],
        descriptionUsesOptionText: true,
      },
    };
  }

  function resolveSectionWhyMatters(section) {
    const title = String(section?.title || "").toLowerCase();

    if (title.includes("project basics") || title.includes("location")) {
      return "These inputs set your baseline scope and regional pricing context, which drives the entire estimate.";
    }

    if (title.includes("fixtures") || title.includes("cabinet") || title.includes("material") || title.includes("roofing system") || title.includes("flooring material")) {
      return "Finish and product level choices are major budget drivers and often explain quote differences.";
    }

    if (title.includes("construction") || title.includes("systems") || title.includes("installation") || title.includes("project conditions") || title.includes("site conditions")) {
      return "Complexity, prep requirements, and trade coordination frequently move projects from on-budget to over-budget.";
    }

    if (title.includes("notes")) {
      return "Special constraints and preferences help capture real-world scope that dropdowns may miss.";
    }

    return section?.description || "These selections help align the estimate with your project scope.";
  }

  function resolveFieldHelpText(field) {
    const helpById = {
      state: "Labor rates and permit norms vary significantly by state.",
      "zip-code": "Use the job-site ZIP for better regional price assumptions.",
      timeline: "Timing affects labor availability, sequencing, and procurement risk.",
      notes: "List must-haves, constraints, or known issues to keep the estimate realistic.",
      "fixture-count": "Include toilets, sinks, showers, tubs, and any added plumbing fixtures.",
      "bathroom-type": "Bathroom type changes fixture count expectations and finish standards.",
      "layout-intent": "Moving plumbing or walls is one of the fastest ways to increase cost and schedule risk.",
      "shower-tub-config": "Wet-area complexity heavily affects waterproofing labor and material costs.",
      "finish-level": "Finish level determines whether your estimate reflects economy, standard, or luxury assumptions.",
      "accessibility-level": "Accessibility choices can add upfront cost but often prevent expensive retrofits later.",
    };

    return helpById[field?.id] || "";
  }

  function enrichDefinitionUx(definition) {
    if (!definition || !Array.isArray(definition.formSections)) {
      return definition;
    }

    definition.formSections.forEach((section) => {
      if (!section.whyMatters) {
        section.whyMatters = resolveSectionWhyMatters(section);
      }

      if (!Array.isArray(section.fields)) {
        return;
      }

      section.fields.forEach((field) => {
        if (!field.helpText) {
          field.helpText = resolveFieldHelpText(field);
        }
      });
    });

    return definition;
  }

  namespace.calculatorDefinitions = {
    "bathroom-remodel": {
      id: "bathroom-remodel",
      templateKey: "bathroom",
      pageTitle: "Bathroom Remodel Cost Estimator | Bathroom Remodel Estimator",
      brandName: "Bathroom Remodel Estimator",
      footerText: "Bathroom Remodel Estimator - accurate renovation estimates for modern homeowners.",
      premiumCta: {
        label: "Unlock Full Report - $29",
        href: "/heiq/buy-bathroom-blueprint.html",
        openInTop: true,
        freeSummary: "One-page estimate summary with your selected scope, budget range, and cost breakdown.",
        premiumSummary: "14-page Bathroom Remodel Blueprint with visual budget analysis, timeline planner, contractor comparison framework, and printable planning tools.",
      },
      hero: {
        heading: "Understand your bathroom remodel budget before you commit.",
        text: "Advistra Home Remodeling Software is a homeowner planning tool that turns renovation uncertainty into clear, trustworthy budget ranges. It combines transparent assumptions, regional pricing context, and quote-comparison support so you can evaluate remodel decisions with more confidence.",
        topCardTitle: "Why homeowners trust it",
        topCardHeading: "Clear planning, not guesswork",
        topCardText: "Use structured inputs to understand what a project should cost before you review contractor pricing.",
        nextSteps: ["Build a project estimate", "Review the cost breakdown", "Compare your budget with contractor quotes"],
      },
      formIntro: {
        title: "Bathroom remodel scope",
        description: "Define the project so the estimate reflects the right scope, finishes, and location.",
      },
      formSections: [
        {
          title: "Bathroom Size & Type",
          description: "Define room size and bathroom type so the estimate starts from the right baseline.",
          fields: [
            {
              type: "select",
              id: "bathroom-size",
              name: "bathroom-size",
              label: "Bathroom size",
              options: ["Small (up to 80 sq ft)", "Medium (80–140 sq ft)", "Large (140+ sq ft)"],
            },
            {
              type: "select",
              id: "bathroom-type",
              name: "bathroom-type",
              label: "Bathroom type",
              options: ["Half bath / powder room", "Full bathroom", "Primary / master bathroom"],
            },
            {
              type: "input",
              id: "timeline",
              name: "timeline",
              label: "Expected timeline",
              placeholder: "e.g. 6–8 weeks",
              fullWidth: true,
            },
          ],
        },
        {
          title: "Layout Intent",
          description: "Capture whether plumbing and walls stay in place or move.",
          fields: [
            {
              type: "select",
              id: "layout-intent",
              name: "layout-intent",
              label: "Layout plan",
              options: [
                "Keep existing layout (no plumbing moves)",
                "Move one plumbing fixture",
                "Move multiple plumbing fixtures or walls",
              ],
            },
            {
              type: "textarea",
              id: "layout-goals",
              name: "layout-goals",
              label: "Layout goals",
              placeholder: "Examples: better flow, larger shower, more storage",
              rows: 3,
              fullWidth: true,
            },
          ],
        },
        {
          title: "Shower / Tub Configuration",
          description: "Choose your wet-area setup because it strongly affects waterproofing and labor.",
          fields: [
            {
              type: "select",
              id: "shower-tub-config",
              name: "shower-tub-config",
              label: "Configuration",
              options: [
                "Keep current tub/shower configuration",
                "Tub-to-shower conversion",
                "Walk-in shower with glass enclosure",
                "Freestanding tub plus separate shower",
              ],
            },
          ],
        },
        {
          title: "Finish Level",
          description: "Set the quality tier so your ranges reflect realistic product and labor assumptions.",
          fields: [
            {
              type: "select",
              id: "finish-level",
              name: "finish-level",
              label: "Finish level",
              options: ["Economy", "Standard", "Premium", "Luxury"],
            },
            {
              type: "input",
              id: "fixture-count",
              name: "fixture-count",
              label: "Fixture count",
              placeholder: "Toilet, sinks, shower, tub",
            },
          ],
        },
        {
          title: "Accessibility & Location",
          description: "Optional aging-in-place scope and location context for tailored pricing.",
          fields: [
            {
              type: "select",
              id: "accessibility-level",
              name: "accessibility-level",
              label: "Accessibility features",
              options: [
                "None planned",
                "Basic aging-in-place (grab bars, handheld shower)",
                "Enhanced accessibility (comfort-height fixtures, wider clearances)",
                "Full accessibility package (curbless shower, reinforced supports)",
              ],
            },
            {
              type: "select",
              id: "state",
              name: "state",
              label: "State",
              options: stateOptions,
            },
            {
              type: "input",
              id: "zip-code",
              name: "zip-code",
              label: "ZIP code",
              placeholder: "e.g. 94103",
            },
          ],
        },
      ],
      estimateCard: {
        title: "Bathroom remodel estimate",
        description: "Review the projected budget range and detailed cost categories for this bathroom renovation.",
        defaultTotal: "$18,400",
        defaultRange: "Typical range: $14,800 — $22,200",
        disclaimer: "The amounts are based on your project selections plus state and ZIP code pricing multipliers derived from regional cost models and industry averages — they are purely estimates and subject to change.",
        showThreePointRange: false,
      },
      breakdownRows: [
        { key: "materials", label: "Materials", valueId: "materials-value", printId: "print-materials", defaultValue: "$6,200" },
        { key: "labor", label: "Labor", valueId: "labor-value", printId: "print-labor", defaultValue: "$5,400" },
        { key: "plumbing", label: "Plumbing", valueId: "plumbing-value", printId: "print-plumbing", defaultValue: "$2,100" },
        { key: "electrical", label: "Electrical", valueId: "electrical-value", printId: "print-electrical", defaultValue: "$1,400" },
        { key: "permits", label: "Permits", valueId: "permits-value", printId: "print-permits", defaultValue: "$1,300" },
      ],
      totalRow: { label: "Total", valueId: "total-value", defaultValue: "$18,400" },
      quoteSection: {
        heading: "Compare contractor quotes against your estimate",
        quotedPlaceholder: "e.g. 18400",
      },
      printTag: "Bathroom remodel estimate",
      bootstrap: {
        calculatorId: "bathroom-remodel",
        quoteMode: "bathroom",
        behavior: {
          showSaveEstimateAlert: true,
          persistQuoteToDashboard: true,
          showSaveQuoteAlert: true,
        },
        breakdownElementIds: {
          materials: "materials-value",
          labor: "labor-value",
          plumbing: "plumbing-value",
          electrical: "electrical-value",
          permits: "permits-value",
          total: "total-value",
        },
        printBreakdownElementIds: {
          materials: "print-materials",
          labor: "print-labor",
          plumbing: "print-plumbing",
          electrical: "print-electrical",
          permits: "print-permits",
        },
        selectionSummaryFields: [
          { label: "Bathroom size", type: "select", fieldId: "bathroom-size" },
          { label: "Bathroom type", type: "select", fieldId: "bathroom-type" },
          { label: "Layout intent", type: "select", fieldId: "layout-intent" },
          { label: "Shower / tub configuration", type: "select", fieldId: "shower-tub-config" },
          { label: "Finish level", type: "select", fieldId: "finish-level" },
          { label: "Accessibility", type: "select", fieldId: "accessibility-level" },
          { label: "Timeline", type: "input", fieldId: "timeline", fallback: "Not specified" },
          { label: "Fixture count", type: "input", fieldId: "fixture-count", fallback: "Not specified" },
          { label: "Layout goals", type: "input", fieldId: "layout-goals", fallback: "Not specified" },
          { label: "Location", type: "location" },
        ],
        dashboard: {
          titlePrefix: "Bathroom remodel",
          titleFieldId: "bathroom-size",
          titleUsesOptionText: false,
          descriptionFieldIds: ["bathroom-type", "layout-intent", "finish-level"],
          descriptionUsesOptionText: false,
        },
      },
    },
    "kitchen-remodel": {
      id: "kitchen-remodel",
      templateKey: "kitchen",
      pageTitle: "Kitchen Remodel Cost Estimator | Advistra Home Remodeling Software",
      hero: {
        heading: "Understand your kitchen remodel budget before you commit.",
        text: "Advistra Home Remodeling Software helps homeowners transform renovation uncertainty into clear, trustworthy budgeting ranges. The kitchen estimator combines transparent assumptions, regional pricing context, and quote-comparison support so you can plan cabinetry, surfaces, appliances, and systems with confidence.",
        topCardTitle: "Why homeowners trust it",
        topCardHeading: "Better planning for one of the most expensive rooms in the home",
        topCardText: "Use structured inputs to understand what a kitchen renovation should cost before you review contractor pricing.",
        nextSteps: ["Build a kitchen estimate", "Review the cost breakdown", "Compare your budget with contractor quotes"],
      },
      formIntro: {
        title: "Kitchen remodel scope",
        description: "Define the project so the estimate reflects the right size, layout, cabinetry, surfaces, and appliance package.",
      },
      formSections: [
        {
          title: "Project Basics",
          description: "Capture the core scope and location for the renovation.",
          fields: [
            {
              type: "select",
              id: "kitchen-size",
              name: "kitchen-size",
              label: "Kitchen size",
              options: ["Small (up to 120 sq ft)", "Medium (120–220 sq ft)", "Large (220+ sq ft)"],
            },
            {
              type: "select",
              id: "layout",
              name: "layout",
              label: "Layout",
              options: ["Galley", "L-Shaped", "U-Shaped", "Island", "Open Concept"],
            },
            { type: "select", id: "state", name: "state", label: "State", options: stateOptions },
            { type: "input", id: "zip-code", name: "zip-code", label: "ZIP code", placeholder: "e.g. 94103" },
            { type: "input", id: "timeline", name: "timeline", label: "Expected timeline", placeholder: "e.g. 8–12 weeks", fullWidth: true },
          ],
        },
        {
          title: "Cabinets",
          description: "Choose the cabinet level that fits the overall finish and budget.",
          fields: [
            { type: "select", id: "cabinets", name: "cabinets", label: "Cabinet type", options: ["Stock", "Semi-Custom", "Custom"] },
          ],
        },
        {
          title: "Surfaces",
          description: "Select the main finishes that drive the visual impact and material cost.",
          fields: [
            { type: "select", id: "countertops", name: "countertops", label: "Countertops", options: ["Laminate", "Quartz", "Granite", "Marble"] },
            { type: "select", id: "flooring", name: "flooring", label: "Flooring", options: ["Vinyl", "Tile", "Hardwood", "Engineered Hardwood"] },
            { type: "select", id: "backsplash", name: "backsplash", label: "Backsplash", options: ["None", "Ceramic Tile", "Glass Tile", "Stone"] },
          ],
        },
        {
          title: "Systems",
          description: "Include the major systems work that affects labor and overall complexity.",
          fields: [
            { type: "select", id: "appliances", name: "appliances", label: "Appliances", options: ["Keep Existing", "Mid-Range Package", "Premium Package"] },
            { type: "select", id: "electrical-changes", name: "electrical-changes", label: "Electrical changes", options: ["None", "Minor", "Major"] },
            { type: "select", id: "plumbing-changes", name: "plumbing-changes", label: "Plumbing changes", options: ["None", "Minor", "Major"] },
            { type: "select", id: "demolition", name: "demolition", label: "Demolition", options: ["Partial", "Full"] },
          ],
        },
        {
          title: "Project Notes",
          description: "Include any details that should shape the estimate.",
          fields: [
            { type: "textarea", id: "notes", name: "notes", label: "Notes", placeholder: "Additional details or preferences", rows: 3, fullWidth: true },
          ],
        },
      ],
      estimateCard: {
        title: "Kitchen remodel estimate",
        description: "Review the projected budget range and detailed cost categories for this kitchen renovation.",
        defaultTotal: "$24,800",
        defaultRange: "Typical range: $20,400 — $29,900",
        lowEstimate: "$20,400",
        averageEstimate: "$24,800",
        highEstimate: "$29,900",
        disclaimer: "The amounts are based on your selections plus state and ZIP code pricing multipliers derived from regional cost models and industry averages — they are purely planning estimates and subject to change.",
        showThreePointRange: true,
      },
      breakdownRows: [
        { key: "materials", label: "Materials", valueId: "materials-value", printId: "print-materials", defaultValue: "$8,600" },
        { key: "labor", label: "Labor", valueId: "labor-value", printId: "print-labor", defaultValue: "$7,400" },
        { key: "plumbing", label: "Plumbing", valueId: "plumbing-value", printId: "print-plumbing", defaultValue: "$2,100" },
        { key: "electrical", label: "Electrical", valueId: "electrical-value", printId: "print-electrical", defaultValue: "$1,600" },
        { key: "demolition", label: "Demolition", valueId: "demolition-value", printId: "print-demolition", defaultValue: "$1,100" },
      ],
      totalRow: { label: "Total", valueId: "total-value", defaultValue: "$24,800" },
      quoteSection: {
        heading: "Compare contractor quotes against your kitchen estimate",
        quotedPlaceholder: "e.g. 24800",
      },
      printTag: "Kitchen remodel estimate",
      bootstrap: baseKitchenLikeConfig("kitchen-remodel", "Kitchen remodel", [
        { label: "Kitchen size", type: "select", fieldId: "kitchen-size", useOptionText: true },
        { label: "Layout", type: "select", fieldId: "layout", useOptionText: true },
        { label: "Cabinets", type: "select", fieldId: "cabinets", useOptionText: true },
        { label: "Countertops", type: "select", fieldId: "countertops", useOptionText: true },
        { label: "Flooring", type: "select", fieldId: "flooring", useOptionText: true },
        { label: "Backsplash", type: "select", fieldId: "backsplash", useOptionText: true },
        { label: "Appliances", type: "select", fieldId: "appliances", useOptionText: true },
        { label: "Electrical changes", type: "select", fieldId: "electrical-changes", useOptionText: true },
        { label: "Plumbing changes", type: "select", fieldId: "plumbing-changes", useOptionText: true },
        { label: "Demolition", type: "select", fieldId: "demolition", useOptionText: true },
        { label: "Timeline", type: "input", fieldId: "timeline", fallback: "Not specified" },
        { label: "Location", type: "location" },
        { label: "Notes", type: "input", fieldId: "notes", fallback: "None" },
      ]),
    },
    "roof-replacement": {
      id: "roof-replacement",
      templateKey: "kitchen",
      pageTitle: "Roof Replacement Cost Estimator | Advistra Home Remodeling Software",
      hero: {
        heading: "Understand your roof replacement budget before you commit.",
        text: "Advistra Home Remodeling Software helps homeowners turn roofing uncertainty into clear, trustworthy budgeting ranges. The roof replacement estimator uses the current planning framework so you can compare project scope, material package, site conditions, and contractor quotes with more confidence.",
        topCardTitle: "Why homeowners trust it",
        topCardHeading: "Clear planning for a high-impact exterior project",
        topCardText: "Use structured inputs to understand what a roof replacement should cost before you review contractor pricing.",
        nextSteps: ["Build a roof estimate", "Review the cost breakdown", "Compare your budget with contractor quotes"],
      },
      formIntro: {
        title: "Roof replacement scope",
        description: "Define the project so the estimate reflects the roof size, complexity, material package, and site conditions.",
      },
      formSections: [
        {
          title: "Project Basics",
          description: "Capture the core scope, location, and timing for the roofing project.",
          fields: [
            {
              type: "select",
              id: "kitchen-size",
              name: "kitchen-size",
              label: "Roof size",
              options: [
                { value: "Small (up to 120 sq ft)", label: "Small (up to 1,500 sq ft)" },
                { value: "Medium (120–220 sq ft)", label: "Medium (1,500–2,500 sq ft)" },
                { value: "Large (220+ sq ft)", label: "Large (2,500+ sq ft)" },
              ],
            },
            {
              type: "select",
              id: "layout",
              name: "layout",
              label: "Roof style",
              options: [
                { value: "Galley", label: "Gable" },
                { value: "L-Shaped", label: "Hip" },
                { value: "U-Shaped", label: "Low-Slope" },
                { value: "Island", label: "Steep-Pitch" },
                { value: "Open Concept", label: "Complex Multi-Level" },
              ],
            },
            { type: "select", id: "state", name: "state", label: "State", options: stateOptions },
            { type: "input", id: "zip-code", name: "zip-code", label: "ZIP code", placeholder: "e.g. 94103" },
            { type: "input", id: "timeline", name: "timeline", label: "Expected timeline", placeholder: "e.g. 1–2 weeks", fullWidth: true },
          ],
        },
        {
          title: "Roofing System",
          description: "Choose the material package that best matches the expected durability and budget.",
          fields: [
            {
              type: "select",
              id: "cabinets",
              name: "cabinets",
              label: "Material package",
              options: [
                { value: "Stock", label: "Asphalt Shingles" },
                { value: "Semi-Custom", label: "Architectural Shingles" },
                { value: "Custom", label: "Metal or Tile" },
              ],
            },
          ],
        },
        {
          title: "Installation Details",
          description: "Select the supporting components that influence labor, protection, and complexity.",
          fields: [
            {
              type: "select",
              id: "countertops",
              name: "countertops",
              label: "Underlayment",
              options: [
                { value: "Laminate", label: "Synthetic Felt" },
                { value: "Quartz", label: "Ice and Water Shield" },
                { value: "Granite", label: "High-Temp Membrane" },
                { value: "Marble", label: "Premium Layered System" },
              ],
            },
            {
              type: "select",
              id: "flooring",
              name: "flooring",
              label: "Flashing package",
              options: [
                { value: "Vinyl", label: "Basic" },
                { value: "Tile", label: "Standard" },
                { value: "Hardwood", label: "Enhanced" },
                { value: "Engineered Hardwood", label: "Premium" },
              ],
            },
            {
              type: "select",
              id: "backsplash",
              name: "backsplash",
              label: "Ventilation upgrades",
              options: [
                { value: "None", label: "None" },
                { value: "Ceramic Tile", label: "Ridge Vent" },
                { value: "Glass Tile", label: "Intake and Ridge" },
                { value: "Stone", label: "Full Ventilation Package" },
              ],
            },
          ],
        },
        {
          title: "Project Conditions",
          description: "Capture the added work that changes labor, disposal, and project complexity.",
          fields: [
            {
              type: "select",
              id: "appliances",
              name: "appliances",
              label: "Tear-off scope",
              options: [
                { value: "Keep Existing", label: "Overlay / Recover" },
                { value: "Mid-Range Package", label: "Single Tear-Off" },
                { value: "Premium Package", label: "Full Tear-Off and Disposal" },
              ],
            },
            { type: "select", id: "electrical-changes", name: "electrical-changes", label: "Structural repairs", options: ["None", "Minor", "Major"] },
            { type: "select", id: "plumbing-changes", name: "plumbing-changes", label: "Gutter updates", options: ["None", "Minor", "Major"] },
            {
              type: "select",
              id: "demolition",
              name: "demolition",
              label: "Site access",
              options: [
                { value: "Partial", label: "Standard Access" },
                { value: "Full", label: "Difficult Access" },
              ],
            },
          ],
        },
        {
          title: "Project Notes",
          description: "Include any details that should shape the estimate.",
          fields: [
            {
              type: "textarea",
              id: "notes",
              name: "notes",
              label: "Notes",
              placeholder: "Steep slopes, skylights, chimneys, or insurance requirements",
              rows: 3,
              fullWidth: true,
            },
          ],
        },
      ],
      estimateCard: {
        title: "Roof replacement estimate",
        description: "Review the projected budget range and detailed cost categories for this roof replacement project.",
        defaultTotal: "$24,800",
        defaultRange: "Typical range: $20,400 — $29,900",
        lowEstimate: "$20,400",
        averageEstimate: "$24,800",
        highEstimate: "$29,900",
        disclaimer: "The amounts are based on your selections plus state and ZIP code pricing multipliers derived from regional cost models and industry averages — they are purely planning estimates and subject to change.",
        showThreePointRange: true,
      },
      breakdownRows: [
        { key: "materials", label: "Materials", valueId: "materials-value", printId: "print-materials", defaultValue: "$8,600" },
        { key: "labor", label: "Labor", valueId: "labor-value", printId: "print-labor", defaultValue: "$7,400" },
        { key: "plumbing", label: "Plumbing", valueId: "plumbing-value", printId: "print-plumbing", defaultValue: "$2,100" },
        { key: "electrical", label: "Electrical", valueId: "electrical-value", printId: "print-electrical", defaultValue: "$1,600" },
        { key: "demolition", label: "Demolition", valueId: "demolition-value", printId: "print-demolition", defaultValue: "$1,100" },
      ],
      totalRow: { label: "Total", valueId: "total-value", defaultValue: "$24,800" },
      quoteSection: {
        heading: "Compare contractor quotes against your roof estimate",
        quotedPlaceholder: "e.g. 24800",
      },
      printTag: "Roof replacement estimate",
      bootstrap: baseKitchenLikeConfig("roof-replacement", "Roof replacement", [
        { label: "Roof size", type: "select", fieldId: "kitchen-size", useOptionText: true },
        { label: "Roof style", type: "select", fieldId: "layout", useOptionText: true },
        { label: "Material package", type: "select", fieldId: "cabinets", useOptionText: true },
        { label: "Underlayment", type: "select", fieldId: "countertops", useOptionText: true },
        { label: "Flashing package", type: "select", fieldId: "flooring", useOptionText: true },
        { label: "Ventilation upgrades", type: "select", fieldId: "backsplash", useOptionText: true },
        { label: "Tear-off scope", type: "select", fieldId: "appliances", useOptionText: true },
        { label: "Structural repairs", type: "select", fieldId: "electrical-changes", useOptionText: true },
        { label: "Gutter updates", type: "select", fieldId: "plumbing-changes", useOptionText: true },
        { label: "Site access", type: "select", fieldId: "demolition", useOptionText: true },
        { label: "Timeline", type: "input", fieldId: "timeline", fallback: "Not specified" },
        { label: "Location", type: "location" },
        { label: "Notes", type: "input", fieldId: "notes", fallback: "None" },
      ]),
    },
    "deck-builder": {
      id: "deck-builder",
      templateKey: "kitchen",
      pageTitle: "Deck Builder Cost Estimator | Advistra Home Remodeling Software",
      hero: {
        heading: "Understand your deck builder budget before you commit.",
        text: "Advistra Home Remodeling Software helps homeowners turn outdoor project uncertainty into clear, trustworthy budgeting ranges. The deck builder estimator uses the current planning framework so you can compare size, material package, site conditions, and contractor quotes with more confidence.",
        topCardTitle: "Why homeowners trust it",
        topCardHeading: "Clear planning for a major outdoor living project",
        topCardText: "Use structured inputs to understand what a new deck or rebuild should cost before you review contractor pricing.",
        nextSteps: ["Build a deck estimate", "Review the cost breakdown", "Compare your budget with contractor quotes"],
      },
      formIntro: {
        title: "Deck builder scope",
        description: "Define the project so the estimate reflects the deck size, layout, material package, and site conditions.",
      },
      formSections: [
        {
          title: "Project Basics",
          description: "Capture the core scope, location, and timing for the deck project.",
          fields: [
            {
              type: "select",
              id: "kitchen-size",
              name: "kitchen-size",
              label: "Deck size",
              options: [
                { value: "Small (up to 120 sq ft)", label: "Small (up to 200 sq ft)" },
                { value: "Medium (120–220 sq ft)", label: "Medium (200–400 sq ft)" },
                { value: "Large (220+ sq ft)", label: "Large (400+ sq ft)" },
              ],
            },
            {
              type: "select",
              id: "layout",
              name: "layout",
              label: "Deck layout",
              options: [
                { value: "Galley", label: "Straight Platform" },
                { value: "L-Shaped", label: "Attached with Stairs" },
                { value: "U-Shaped", label: "Multi-Level" },
                { value: "Island", label: "Wraparound" },
                { value: "Open Concept", label: "Poolside or Detached" },
              ],
            },
            { type: "select", id: "state", name: "state", label: "State", options: stateOptions },
            { type: "input", id: "zip-code", name: "zip-code", label: "ZIP code", placeholder: "e.g. 94103" },
            { type: "input", id: "timeline", name: "timeline", label: "Expected timeline", placeholder: "e.g. 2–4 weeks", fullWidth: true },
          ],
        },
        {
          title: "Materials",
          description: "Choose the decking package that best matches the finish level and budget.",
          fields: [
            {
              type: "select",
              id: "cabinets",
              name: "cabinets",
              label: "Decking package",
              options: [
                { value: "Stock", label: "Pressure-Treated" },
                { value: "Semi-Custom", label: "Composite" },
                { value: "Custom", label: "Hardwood" },
              ],
            },
          ],
        },
        {
          title: "Design Features",
          description: "Select the details that influence labor, complexity, and finish quality.",
          fields: [
            {
              type: "select",
              id: "countertops",
              name: "countertops",
              label: "Railing style",
              options: [
                { value: "Laminate", label: "Basic Wood" },
                { value: "Quartz", label: "Composite" },
                { value: "Granite", label: "Cable or Metal" },
                { value: "Marble", label: "Premium Glass" },
              ],
            },
            {
              type: "select",
              id: "flooring",
              name: "flooring",
              label: "Stair package",
              options: [
                { value: "Vinyl", label: "None" },
                { value: "Tile", label: "Standard" },
                { value: "Hardwood", label: "Wide with Landing" },
                { value: "Engineered Hardwood", label: "Multi-Access" },
              ],
            },
            {
              type: "select",
              id: "backsplash",
              name: "backsplash",
              label: "Built-in features",
              options: [
                { value: "None", label: "None" },
                { value: "Ceramic Tile", label: "Planter and Benches" },
                { value: "Glass Tile", label: "Pergola or Lighting" },
                { value: "Stone", label: "Full Outdoor Kitchen Tie-In" },
              ],
            },
          ],
        },
        {
          title: "Site Conditions",
          description: "Capture the structural and utility work that can increase scope.",
          fields: [
            {
              type: "select",
              id: "appliances",
              name: "appliances",
              label: "Existing structure",
              options: [
                { value: "Keep Existing", label: "New Build" },
                { value: "Mid-Range Package", label: "Replace Existing Deck" },
                { value: "Premium Package", label: "Rebuild with Reinforcement" },
              ],
            },
            { type: "select", id: "electrical-changes", name: "electrical-changes", label: "Electrical work", options: ["None", "Minor", "Major"] },
            { type: "select", id: "plumbing-changes", name: "plumbing-changes", label: "Footing and drainage updates", options: ["None", "Minor", "Major"] },
            {
              type: "select",
              id: "demolition",
              name: "demolition",
              label: "Removal scope",
              options: [
                { value: "Partial", label: "Partial" },
                { value: "Full", label: "Full" },
              ],
            },
          ],
        },
        {
          title: "Project Notes",
          description: "Include any details that should shape the estimate.",
          fields: [
            {
              type: "textarea",
              id: "notes",
              name: "notes",
              label: "Notes",
              placeholder: "Additional details or preferences",
              rows: 3,
              fullWidth: true,
            },
          ],
        },
      ],
      estimateCard: {
        title: "Deck builder estimate",
        description: "Review the projected budget range and detailed cost categories for this deck project.",
        defaultTotal: "$24,800",
        defaultRange: "Typical range: $20,400 — $29,900",
        lowEstimate: "$20,400",
        averageEstimate: "$24,800",
        highEstimate: "$29,900",
        disclaimer: "The amounts are based on your selections plus state and ZIP code pricing multipliers derived from regional cost models and industry averages — they are purely planning estimates and subject to change.",
        showThreePointRange: true,
      },
      breakdownRows: [
        { key: "materials", label: "Materials", valueId: "materials-value", printId: "print-materials", defaultValue: "$8,600" },
        { key: "labor", label: "Labor", valueId: "labor-value", printId: "print-labor", defaultValue: "$7,400" },
        { key: "plumbing", label: "Plumbing", valueId: "plumbing-value", printId: "print-plumbing", defaultValue: "$2,100" },
        { key: "electrical", label: "Electrical", valueId: "electrical-value", printId: "print-electrical", defaultValue: "$1,600" },
        { key: "demolition", label: "Demolition", valueId: "demolition-value", printId: "print-demolition", defaultValue: "$1,100" },
      ],
      totalRow: { label: "Total", valueId: "total-value", defaultValue: "$24,800" },
      quoteSection: {
        heading: "Compare contractor quotes against your deck estimate",
        quotedPlaceholder: "e.g. 24800",
      },
      printTag: "Deck builder estimate",
      bootstrap: baseKitchenLikeConfig("deck-builder", "Deck builder", [
        { label: "Deck size", type: "select", fieldId: "kitchen-size", useOptionText: true },
        { label: "Deck layout", type: "select", fieldId: "layout", useOptionText: true },
        { label: "Decking package", type: "select", fieldId: "cabinets", useOptionText: true },
        { label: "Railing style", type: "select", fieldId: "countertops", useOptionText: true },
        { label: "Stair package", type: "select", fieldId: "flooring", useOptionText: true },
        { label: "Built-in features", type: "select", fieldId: "backsplash", useOptionText: true },
        { label: "Existing structure", type: "select", fieldId: "appliances", useOptionText: true },
        { label: "Electrical work", type: "select", fieldId: "electrical-changes", useOptionText: true },
        { label: "Footing and drainage updates", type: "select", fieldId: "plumbing-changes", useOptionText: true },
        { label: "Removal scope", type: "select", fieldId: "demolition", useOptionText: true },
        { label: "Timeline", type: "input", fieldId: "timeline", fallback: "Not specified" },
        { label: "Location", type: "location" },
        { label: "Notes", type: "input", fieldId: "notes", fallback: "None" },
      ]),
    },
    "flooring-installation": {
      id: "flooring-installation",
      templateKey: "kitchen",
      pageTitle: "Flooring Installation Cost Estimator | Advistra Home Remodeling Software",
      hero: {
        heading: "Understand your flooring installation budget before you commit.",
        text: "Advistra Home Remodeling Software helps homeowners turn flooring uncertainty into clear, trustworthy budgeting ranges. The flooring installation estimator uses the current planning framework so you can compare size, material package, prep conditions, and contractor quotes with more confidence.",
        topCardTitle: "Why homeowners trust it",
        topCardHeading: "Clear planning for a finish upgrade that affects every room",
        topCardText: "Use structured inputs to understand what a flooring installation should cost before you review contractor pricing.",
        nextSteps: ["Build a flooring estimate", "Review the cost breakdown", "Compare your budget with contractor quotes"],
      },
      formIntro: {
        title: "Flooring installation scope",
        description: "Define the project so the estimate reflects the flooring area, material package, prep work, and removal needs.",
      },
      formSections: [
        {
          title: "Project Basics",
          description: "Capture the core scope, location, and timing for the flooring project.",
          fields: [
            {
              type: "select",
              id: "kitchen-size",
              name: "kitchen-size",
              label: "Project size",
              options: [
                { value: "Small (up to 120 sq ft)", label: "Small (up to 400 sq ft)" },
                { value: "Medium (120–220 sq ft)", label: "Medium (400–900 sq ft)" },
                { value: "Large (220+ sq ft)", label: "Large (900+ sq ft)" },
              ],
            },
            {
              type: "select",
              id: "layout",
              name: "layout",
              label: "Room layout",
              options: [
                { value: "Galley", label: "Single Room" },
                { value: "L-Shaped", label: "Open Concept" },
                { value: "U-Shaped", label: "Multi-Room" },
                { value: "Island", label: "Hallways and Stairs" },
                { value: "Open Concept", label: "Whole-Home" },
              ],
            },
            { type: "select", id: "state", name: "state", label: "State", options: stateOptions },
            { type: "input", id: "zip-code", name: "zip-code", label: "ZIP code", placeholder: "e.g. 94103" },
            { type: "input", id: "timeline", name: "timeline", label: "Expected timeline", placeholder: "e.g. 2–7 days", fullWidth: true },
          ],
        },
        {
          title: "Flooring Material",
          description: "Choose the material package that best matches the finish level and budget.",
          fields: [
            {
              type: "select",
              id: "cabinets",
              name: "cabinets",
              label: "Material package",
              options: [
                { value: "Stock", label: "Budget" },
                { value: "Semi-Custom", label: "Standard" },
                { value: "Custom", label: "Premium" },
              ],
            },
          ],
        },
        {
          title: "Installation Details",
          description: "Select the details that influence labor, complexity, and finish quality.",
          fields: [
            {
              type: "select",
              id: "countertops",
              name: "countertops",
              label: "Floor type",
              options: [
                { value: "Laminate", label: "Vinyl Plank" },
                { value: "Quartz", label: "Laminate" },
                { value: "Granite", label: "Hardwood" },
                { value: "Marble", label: "Tile or Stone" },
              ],
            },
            {
              type: "select",
              id: "flooring",
              name: "flooring",
              label: "Subfloor condition",
              options: [
                { value: "Vinyl", label: "Ready for Install" },
                { value: "Tile", label: "Minor Repairs Needed" },
                { value: "Hardwood", label: "Leveling Required" },
                { value: "Engineered Hardwood", label: "Major Prep Work" },
              ],
            },
            {
              type: "select",
              id: "backsplash",
              name: "backsplash",
              label: "Trim and transitions",
              options: [
                { value: "None", label: "None" },
                { value: "Ceramic Tile", label: "Basic Trim" },
                { value: "Glass Tile", label: "Premium Trim" },
                { value: "Stone", label: "Custom Millwork Tie-In" },
              ],
            },
          ],
        },
        {
          title: "Project Conditions",
          description: "Capture add-on scope that may affect labor and support trades.",
          fields: [
            {
              type: "select",
              id: "appliances",
              name: "appliances",
              label: "Furniture moving",
              options: [
                { value: "Keep Existing", label: "Owner-Handled" },
                { value: "Mid-Range Package", label: "Crew Assisted" },
                { value: "Premium Package", label: "Full White-Glove" },
              ],
            },
            { type: "select", id: "electrical-changes", name: "electrical-changes", label: "Radiant heat updates", options: ["None", "Minor", "Major"] },
            { type: "select", id: "plumbing-changes", name: "plumbing-changes", label: "Moisture mitigation", options: ["None", "Minor", "Major"] },
            {
              type: "select",
              id: "demolition",
              name: "demolition",
              label: "Existing floor removal",
              options: [
                { value: "Partial", label: "Partial" },
                { value: "Full", label: "Full" },
              ],
            },
          ],
        },
        {
          title: "Project Notes",
          description: "Include any details that should shape the estimate.",
          fields: [
            {
              type: "textarea",
              id: "notes",
              name: "notes",
              label: "Notes",
              placeholder: "Additional details or preferences",
              rows: 3,
              fullWidth: true,
            },
          ],
        },
      ],
      estimateCard: {
        title: "Flooring installation estimate",
        description: "Review the projected budget range and detailed cost categories for this flooring project.",
        defaultTotal: "$24,800",
        defaultRange: "Typical range: $20,400 — $29,900",
        lowEstimate: "$20,400",
        averageEstimate: "$24,800",
        highEstimate: "$29,900",
        disclaimer: "The amounts are based on your selections plus state and ZIP code pricing multipliers derived from regional cost models and industry averages — they are purely planning estimates and subject to change.",
        showThreePointRange: true,
      },
      breakdownRows: [
        { key: "materials", label: "Materials", valueId: "materials-value", printId: "print-materials", defaultValue: "$8,600" },
        { key: "labor", label: "Labor", valueId: "labor-value", printId: "print-labor", defaultValue: "$7,400" },
        { key: "plumbing", label: "Plumbing", valueId: "plumbing-value", printId: "print-plumbing", defaultValue: "$2,100" },
        { key: "electrical", label: "Electrical", valueId: "electrical-value", printId: "print-electrical", defaultValue: "$1,600" },
        { key: "demolition", label: "Demolition", valueId: "demolition-value", printId: "print-demolition", defaultValue: "$1,100" },
      ],
      totalRow: { label: "Total", valueId: "total-value", defaultValue: "$24,800" },
      quoteSection: {
        heading: "Compare contractor quotes against your flooring estimate",
        quotedPlaceholder: "e.g. 24800",
      },
      printTag: "Flooring installation estimate",
      bootstrap: baseKitchenLikeConfig("flooring-installation", "Flooring installation", [
        { label: "Project size", type: "select", fieldId: "kitchen-size", useOptionText: true },
        { label: "Room layout", type: "select", fieldId: "layout", useOptionText: true },
        { label: "Material package", type: "select", fieldId: "cabinets", useOptionText: true },
        { label: "Floor type", type: "select", fieldId: "countertops", useOptionText: true },
        { label: "Subfloor condition", type: "select", fieldId: "flooring", useOptionText: true },
        { label: "Trim and transitions", type: "select", fieldId: "backsplash", useOptionText: true },
        { label: "Furniture moving", type: "select", fieldId: "appliances", useOptionText: true },
        { label: "Radiant heat updates", type: "select", fieldId: "electrical-changes", useOptionText: true },
        { label: "Moisture mitigation", type: "select", fieldId: "plumbing-changes", useOptionText: true },
        { label: "Existing floor removal", type: "select", fieldId: "demolition", useOptionText: true },
        { label: "Timeline", type: "input", fieldId: "timeline", fallback: "Not specified" },
        { label: "Location", type: "location" },
        { label: "Notes", type: "input", fieldId: "notes", fallback: "None" },
      ]),
    },
  };

  Object.values(namespace.calculatorDefinitions).forEach((definition) => {
    enrichDefinitionUx(definition);
  });
})(window);
