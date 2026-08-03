(function registerContractorQuoteAnalysisService(windowObject) {
  const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});
  namespace.services = namespace.services || {};

  function formatCurrency(value) {
    const numericValue = Number(value || 0);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(Number.isNaN(numericValue) ? 0 : numericValue);
  }

  function parseNumeric(value) {
    if (typeof value === "number") {
      return Number.isFinite(value) ? value : 0;
    }

    const cleaned = String(value || "").replace(/[^\d.-]/g, "");
    const numeric = Number(cleaned);
    return Number.isFinite(numeric) ? numeric : 0;
  }

  class ContractorQuoteAnalysisService {
    analyzeQuote(amount, estimateSummary) {
      const quoteAmount = parseNumeric(amount);
      const average = parseNumeric(estimateSummary?.average);
      const low = parseNumeric(estimateSummary?.low);
      const high = parseNumeric(estimateSummary?.high);
      const differenceFromAverage = Math.round(quoteAmount - average);

      if (quoteAmount < low) {
        return {
          statusKey: "below",
          statusLabel: "Below Expected Range",
          statusClass: "quote-status-below",
          differenceFromAverage,
          recommendation: "This quote is significantly lower than expected. Verify that all required work is included.",
        };
      }

      if (quoteAmount <= high) {
        return {
          statusKey: "within",
          statusLabel: "Within Expected Range",
          statusClass: "quote-status-within",
          differenceFromAverage,
          recommendation: "This quote falls within the expected range.",
        };
      }

      const slightThreshold = Math.round(high * 1.15);
      if (quoteAmount <= slightThreshold) {
        return {
          statusKey: "slightly-above",
          statusLabel: "Slightly Above Expected Range",
          statusClass: "quote-status-slightly-above",
          differenceFromAverage,
          recommendation: "This quote is slightly above expected. Review scope details and negotiate line items.",
        };
      }

      return {
        statusKey: "significantly-above",
        statusLabel: "Significantly Above Expected Range",
        statusClass: "quote-status-significantly-above",
        differenceFromAverage,
        recommendation: "This quote is considerably higher than expected. Consider requesting additional quotes.",
      };
    }

    formatDifference(value) {
      const numericValue = Number(value || 0);
      const prefix = numericValue > 0 ? "+" : "";
      return `${prefix}${formatCurrency(numericValue)}`;
    }

    formatCurrency(value) {
      return formatCurrency(value);
    }
  }

  namespace.services.ContractorQuoteAnalysisService = ContractorQuoteAnalysisService;
  namespace.services.contractorQuoteAnalysis = namespace.services.contractorQuoteAnalysis || new ContractorQuoteAnalysisService();
})(window);
