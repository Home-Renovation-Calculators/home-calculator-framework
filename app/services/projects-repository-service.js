(function registerProjectsRepositoryService(windowObject) {
  const STORAGE_KEY = "heq_saved_projects";
  const namespace = (windowObject.HomeEstimateIQ = windowObject.HomeEstimateIQ || {});
  namespace.services = namespace.services || {};

  class ProjectsRepository {
    async saveProject(_projectPayload) {
      throw new Error("saveProject must be implemented by a repository adapter.");
    }

    async loadProjects() {
      throw new Error("loadProjects must be implemented by a repository adapter.");
    }

    async getProjectById(projectId) {
      const projects = await this.loadProjects();
      return projects.find((project) => project.id === projectId) || null;
    }

    async updateProjectById(_projectId, _updater) {
      throw new Error("updateProjectById must be implemented by a repository adapter.");
    }

    async deleteProjectById(_projectId) {
      throw new Error("deleteProjectById must be implemented by a repository adapter.");
    }
  }

  class LocalStorageProjectsRepository extends ProjectsRepository {
    constructor(storage = windowObject.localStorage, storageKey = STORAGE_KEY) {
      super();
      this.storage = storage;
      this.storageKey = storageKey;
    }

    async loadProjects() {
      try {
        const raw = this.storage.getItem(this.storageKey);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.warn("Failed to load saved projects", error);
        return [];
      }
    }

    async saveProject(projectPayload) {
      const existingProjects = await this.loadProjects();
      const nextProjects = [projectPayload, ...existingProjects].slice(0, 50);
      this.storage.setItem(this.storageKey, JSON.stringify(nextProjects));
      return projectPayload;
    }

    async updateProjectById(projectId, updater) {
      const projects = await this.loadProjects();
      let updatedProject = null;

      const nextProjects = projects.map((project) => {
        if (project.id !== projectId) {
          return project;
        }

        const candidate = typeof updater === "function" ? updater(project) : { ...project, ...updater };
        updatedProject = { ...project, ...candidate };
        return updatedProject;
      });

      if (!updatedProject) {
        return null;
      }

      this.storage.setItem(this.storageKey, JSON.stringify(nextProjects));
      return updatedProject;
    }

    async deleteProjectById(projectId) {
      const projects = await this.loadProjects();
      const nextProjects = projects.filter((project) => project.id !== projectId);
      const hasDeleted = nextProjects.length !== projects.length;

      if (hasDeleted) {
        this.storage.setItem(this.storageKey, JSON.stringify(nextProjects));
      }

      return hasDeleted;
    }
  }

  function resolveProjectsRepository() {
    // Future backend integration can provide createProjectsRepository() without UI changes.
    if (typeof namespace.createProjectsRepository === "function") {
      return namespace.createProjectsRepository();
    }

    if (!namespace.projectsRepository) {
      namespace.projectsRepository = new LocalStorageProjectsRepository();
    }

    return namespace.projectsRepository;
  }

  namespace.services.ProjectsRepository = ProjectsRepository;
  namespace.services.LocalStorageProjectsRepository = LocalStorageProjectsRepository;
  namespace.resolveProjectsRepository = namespace.resolveProjectsRepository || resolveProjectsRepository;
})(window);