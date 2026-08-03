(function registerCalculatorEngine(windowObject) {
  const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});
  namespace.core = namespace.core || {};

  class RegionalPricingService {
    constructor(config) {
      this.config = config;
    }

    getStateAdjustment(stateCode) {
      return this.config.stateAdjustments[stateCode] || this.config.nationalAdjustments;
    }

    getZipAdjustment(zipCode) {
      if (!zipCode) {
        return null;
      }

      const normalizedZip = zipCode.toString().replace(/\D/g, "").slice(0, 5);
      return this.config.zipAdjustments[normalizedZip] || null;
    }

    getMetroNameFromZip(zipCode) {
      if (!zipCode || !this.config.zip3ToMetro) {
        return null;
      }

      const normalizedZip = zipCode.toString().replace(/\D/g, "").slice(0, 5);
      if (!normalizedZip) {
        return null;
      }

      const zip3 = normalizedZip.slice(0, 3);
      return this.config.zip3ToMetro[zip3] || null;
    }

    getMetroAdjustment(metroName) {
      if (!metroName || !this.config.metroAdjustments) {
        return null;
      }

      return this.config.metroAdjustments[metroName] || null;
    }

    resolveRegionalProfile(context = {}) {
      const stateMultipliers = this.getStateAdjustment(context.state);
      const zipMultipliers = this.getZipAdjustment(context.zip);
      const metroName = zipMultipliers ? null : this.getMetroNameFromZip(context.zip);
      const metroMultipliers = zipMultipliers ? null : this.getMetroAdjustment(metroName);
      const localMultipliers = zipMultipliers || metroMultipliers;
      const localSource = zipMultipliers
        ? "zip"
        : metroMultipliers
          ? "metro"
          : "state";
      const categories = Object.keys(this.config.nationalAdjustments);

      const multipliers = categories.reduce((result, category) => {
        const stateValue = stateMultipliers[category] ?? 1;
        const localValue = localMultipliers ? (localMultipliers[category] ?? 1) : 1;
        result[category] = stateValue * localValue;
        return result;
      }, {});

      return {
        multipliers,
        source: localSource,
        metroName,
        normalizedZip: context.zip ? String(context.zip).replace(/\D/g, "").slice(0, 5) : "",
      };
    }

    getRegionalMultipliers(context = {}) {
      return this.resolveRegionalProfile(context).multipliers;
    }

    async refresh(apiClient) {
      if (!apiClient || typeof apiClient.fetchRegionalAdjustments !== "function") {
        return;
      }

      const updates = await apiClient.fetchRegionalAdjustments();

      if (updates.states) {
        this.config.stateAdjustments = { ...this.config.stateAdjustments, ...updates.states };
      }

      if (updates.zips) {
        this.config.zipAdjustments = { ...this.config.zipAdjustments, ...updates.zips };
      }
    }
  }

  class RegionalPricingAPI {
    constructor(baseUrl) {
      this.baseUrl = baseUrl;
    }

    async parseJsonSafe(response) {
      if (!response || !response.ok) {
        return {};
      }

      const contentType = String(response.headers?.get("content-type") || "").toLowerCase();
      const bodyText = await response.text();

      if (!bodyText.trim()) {
        return {};
      }

      if (!contentType.includes("application/json") && !contentType.includes("text/json")) {
        return {};
      }

      try {
        const parsed = JSON.parse(bodyText);
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch (_error) {
        return {};
      }
    }

    async fetchRegionalAdjustments() {
      const [stateResponse, zipResponse] = await Promise.all([
        fetch(`${this.baseUrl}/state-adjustments`),
        fetch(`${this.baseUrl}/zip-adjustments`),
      ]);

      const [states, zips] = await Promise.all([
        this.parseJsonSafe(stateResponse),
        this.parseJsonSafe(zipResponse),
      ]);
      return { states, zips };
    }
  }

  class PricingEngine {
    constructor(config, regionalPricingService = null) {
      this.config = config;
      this.regionalPricingService = regionalPricingService;
    }

    getFieldModifiers(selectedOptions) {
      return Object.entries(selectedOptions).reduce((modifiers, [field, value]) => {
        const fieldConfig = this.config.fieldModifiers[field] || {};
        const optionModifiers = fieldConfig[value] || {};

        this.config.categories.forEach((category) => {
          modifiers[category] = (modifiers[category] || 1) * (optionModifiers[category] ?? 1);
        });

        return modifiers;
      }, {});
    }

    calculateBaseBreakdown(modifiers) {
      return this.config.categories.reduce((breakdown, category) => {
        const baseValue = this.config.baseCategoryValues[category] || 0;
        breakdown[category] = Math.round(baseValue * (modifiers[category] || 1));
        return breakdown;
      }, {});
    }

    applyRegionalMultipliers(breakdown, regionContext = {}) {
      if (!this.regionalPricingService) {
        return {
          breakdown,
          regionalProfile: {
            source: "national",
            metroName: null,
            normalizedZip: "",
            multipliers: this.config.categories.reduce((result, category) => {
              result[category] = 1;
              return result;
            }, {}),
          },
        };
      }

      const regionalProfile = this.regionalPricingService.resolveRegionalProfile(regionContext);
      const adjustedBreakdown = Object.entries(breakdown).reduce((result, [category, value]) => {
        result[category] = Math.round(value * (regionalProfile.multipliers[category] ?? 1));
        return result;
      }, {});

      return {
        breakdown: adjustedBreakdown,
        regionalProfile,
      };
    }

    applyRangeMultiplier(breakdown, rangeKey) {
      const multiplier = this.config.rangeMultipliers[rangeKey] || 1;
      return Object.entries(breakdown).reduce((rangeBreakdown, [category, value]) => {
        rangeBreakdown[category] = Math.round(value * multiplier);
        return rangeBreakdown;
      }, {});
    }

    totalFromBreakdown(breakdown) {
      return this.config.categories.reduce((sum, category) => sum + (breakdown[category] || 0), 0);
    }

    buildEstimate(selectedOptions, regionContext = {}) {
      const fieldModifiers = this.getFieldModifiers(selectedOptions);
      const baseBreakdown = this.calculateBaseBreakdown(fieldModifiers);
      const regionalResult = this.applyRegionalMultipliers(baseBreakdown, regionContext);
      const regionalBreakdown = regionalResult.breakdown;
      const lowBreakdown = this.applyRangeMultiplier(regionalBreakdown, "low");
      const highBreakdown = this.applyRangeMultiplier(regionalBreakdown, "high");

      return {
        regionalProfile: regionalResult.regionalProfile,
        average: {
          breakdown: regionalBreakdown,
          total: this.totalFromBreakdown(regionalBreakdown),
        },
        low: {
          breakdown: lowBreakdown,
          total: this.totalFromBreakdown(lowBreakdown),
        },
        high: {
          breakdown: highBreakdown,
          total: this.totalFromBreakdown(highBreakdown),
        },
      };
    }
  }

  namespace.core.RegionalPricingService = RegionalPricingService;
  namespace.core.RegionalPricingAPI = RegionalPricingAPI;
  namespace.core.PricingEngine = PricingEngine;
})(window);
