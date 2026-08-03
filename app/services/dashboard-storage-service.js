(function registerDashboardStorageService(windowObject) {
  const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});
  namespace.services = namespace.services || {};

  const DASHBOARD_STORAGE_KEY = "heq_dashboard_estimates";

  class DashboardStorageService {
    constructor(storage = windowObject.localStorage, storageKey = DASHBOARD_STORAGE_KEY) {
      this.storage = storage;
      this.storageKey = storageKey;
    }

    loadAll() {
      try {
        const rawValue = this.storage.getItem(this.storageKey);
        return rawValue ? JSON.parse(rawValue) : [];
      } catch (error) {
        console.warn("Unable to load dashboard estimates", error);
        return [];
      }
    }

    saveSummary(summary, maxItems = 5) {
      try {
        const existingItems = this.loadAll();
        const updatedItems = [summary, ...existingItems.filter((item) => item.id !== summary.id)].slice(0, maxItems);
        this.storage.setItem(this.storageKey, JSON.stringify(updatedItems));
        return updatedItems;
      } catch (error) {
        console.warn("Unable to save dashboard estimate", error);
        return this.loadAll();
      }
    }
  }

  namespace.services.DashboardStorageService = DashboardStorageService;
  namespace.services.dashboardStorage = namespace.services.dashboardStorage || new DashboardStorageService();
})(window);
