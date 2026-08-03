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

    getRegionalMultipliers(context = {}) {
      const stateMultipliers = this.getStateAdjustment(context.state);
      const zipMultipliers = this.getZipAdjustment(context.zip);
      const categories = Object.keys(this.config.nationalAdjustments);

      return categories.reduce((multipliers, category) => {
        let value = stateMultipliers[category] ?? 1;

        if (zipMultipliers) {
          value *= zipMultipliers[category] ?? 1;
        }

        multipliers[category] = value;
        return multipliers;
      }, {});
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

    async fetchRegionalAdjustments() {
      const [stateResponse, zipResponse] = await Promise.all([
        fetch(`${this.baseUrl}/state-adjustments`),
        fetch(`${this.baseUrl}/zip-adjustments`),
      ]);

      const [states, zips] = await Promise.all([stateResponse.json(), zipResponse.json()]);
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
        return breakdown;
      }

      const multipliers = this.regionalPricingService.getRegionalMultipliers(regionContext);
      return Object.entries(breakdown).reduce((adjustedBreakdown, [category, value]) => {
        adjustedBreakdown[category] = Math.round(value * (multipliers[category] ?? 1));
        return adjustedBreakdown;
      }, {});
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
      const regionalBreakdown = this.applyRegionalMultipliers(baseBreakdown, regionContext);
      const lowBreakdown = this.applyRangeMultiplier(regionalBreakdown, "low");
      const highBreakdown = this.applyRangeMultiplier(regionalBreakdown, "high");

      return {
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
