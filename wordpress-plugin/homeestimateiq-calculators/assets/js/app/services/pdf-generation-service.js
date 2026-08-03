(function registerPdfGenerationService(windowObject) {
  const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});
  namespace.services = namespace.services || {};

  class PdfGenerationService {
    generateCurrentView() {
      // Keeps current behavior while providing a single replaceable abstraction.
      windowObject.print();
    }
  }

  namespace.services.PdfGenerationService = PdfGenerationService;
  namespace.services.pdfGeneration = namespace.services.pdfGeneration || new PdfGenerationService();
})(window);
