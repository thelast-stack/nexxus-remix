/**
 * PROJECTS — Serviço de Projectos.
 */
import { dbFirestore } from '../../services/firebase';
import { collection, doc, getDocs, setDoc, onSnapshot } from 'firebase/firestore';

export interface Project {
  id: string; projectCode: string; name: string; description?: string;
  clientId?: string; contractRef?: string; projectManager?: string;
  startDate?: string; endDate?: string; budgetAoa?: number; actualCostAoa?: number;
  progressPercent?: number; status: 'planeado'|'em_execucao'|'concluido'|'cancelado'|'suspenso';
  phases?: any[]; milestones?: any[]; risks?: any[]; createdAt: string;
}

class ProjectsService {
  private projects: Project[] = [];
  private listeners = new Set<() => void>();
  private initialized = false;

  constructor() { this.init().catch(() => {}); }

  private async init() {
    if (this.initialized) return; this.initialized = true;
    try {
      onSnapshot(collection(dbFirestore, 'projects'), (snap) => {
        this.projects = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Project);
        this.listeners.forEach((cb) => cb());
      });
    } catch {}
  }

  subscribe(cb: () => void) { this.listeners.add(cb); return () => this.listeners.delete(cb); }
  getAll(): Project[] { return [...this.projects]; }
  getById(id: string): Project | undefined { return this.projects.find((p) => p.id === id); }
  getByClient(clientId: string): Project[] { return this.projects.filter((p) => p.clientId === clientId); }

  async create(data: Omit<Project, 'id'|'projectCode'|'createdAt'>): Promise<Project> {
    const p: Project = { ...data, id: `prj-${Date.now()}`, projectCode: `PRJ-2026-${String(this.projects.length+1).padStart(3,'0')}`, createdAt: new Date().toISOString() };
    await setDoc(doc(dbFirestore, 'projects', p.id), JSON.parse(JSON.stringify(p)));
    return p;
  }

  async update(id: string, patch: Partial<Project>): Promise<void> {
    await setDoc(doc(dbFirestore, 'projects', id), patch, { merge: true });
  }

  getStats() {
    const byStatus: Record<string, number> = {};
    let totalBudget = 0, totalActual = 0;
    for (const p of this.projects) {
      byStatus[p.status] = (byStatus[p.status]||0)+1;
      totalBudget += p.budgetAoa || 0;
      totalActual += p.actualCostAoa || 0;
    }
    return { total: this.projects.length, byStatus, totalBudgetAoa: totalBudget, totalActualCostAoa: totalActual };
  }
}
export const projectsService = new ProjectsService();
