/** PROJECTS — Serviço. */
export interface Project { id: string; code: string; name: string; description?: string; clientId?: string; status: string; startDate?: string; endDate?: string; budgetAoa?: number; actualCostAoa?: number; progressPercent: number; managerId?: string; }
export interface ProjectTask { id: string; projectId: string; title: string; assignedTo?: string; status: string; dueDate?: string; }
const projects: Project[] = [];
const tasks: ProjectTask[] = [];
export const projectsService = {
  async getProjects() { return projects; },
  async getProjectById(id: string) { return projects.find(p => p.id === id); },
  async createProject(p: Omit<Project, 'id' | 'progressPercent'>) { const np = { ...p, id: `prj-${Date.now()}`, progressPercent: 0, status: p.status || 'planeado' }; projects.push(np); return np; },
  async updateProgress(id: string, percent: number) { const p = projects.find(x => x.id === id); if (p) p.progressPercent = percent; return p; },
  async getTasks(projectId: string) { return tasks.filter(t => t.projectId === projectId); },
  async createTask(t: Omit<ProjectTask, 'id'>) { const nt = { ...t, id: `tsk-${Date.now()}`, status: t.status || 'pendente' }; tasks.push(nt); return nt; },
};
export default projectsService;
