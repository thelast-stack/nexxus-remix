/**
 * QMS — Serviço de Qualidade.
 */
import { dbFirestore } from '../../services/firebase';
import { collection, doc, getDocs, setDoc, onSnapshot, query, where } from 'firebase/firestore';

export interface NonConformity {
  id: string; ncNumber: string; title: string; description: string;
  sourceDomain?: string; severity: 'baixa'|'media'|'alta'|'critica';
  status: 'aberta'|'em_analise'|'accao_definida'|'em_execucao'|'concluida'|'verificada';
  rootCause?: string; correctiveAction?: string; assignedTo?: string;
  dueDate?: string; resolvedAt?: string; createdBy?: string; createdAt: string;
}

class QmsService {
  private ncs: NonConformity[] = [];
  private listeners = new Set<() => void>();
  private initialized = false;

  constructor() { this.init().catch(() => {}); }

  private async init() {
    if (this.initialized) return; this.initialized = true;
    try {
      onSnapshot(collection(dbFirestore, 'non_conformities'), (snap) => {
        this.ncs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as NonConformity);
        this.listeners.forEach((cb) => cb());
      });
    } catch {}
  }

  subscribe(cb: () => void) { this.listeners.add(cb); return () => this.listeners.delete(cb); }
  getAllNCs(): NonConformity[] { return [...this.ncs]; }
  getOpenNCs(): NonConformity[] { return this.ncs.filter((n) => n.status !== 'concluida' && n.status !== 'verificada'); }
  getById(id: string): NonConformity | undefined { return this.ncs.find((n) => n.id === id); }

  async createNC(data: Omit<NonConformity, 'id'|'ncNumber'|'createdAt'|'status'> & { status?: NonConformity['status'] }): Promise<NonConformity> {
    const nc: NonConformity = {
      ...data, id: `nc-${Date.now()}`, ncNumber: `NC-2026-${String(this.ncs.length+1).padStart(4,'0')}`,
      status: data.status || 'aberta', createdAt: new Date().toISOString(),
    };
    await setDoc(doc(dbFirestore, 'non_conformities', nc.id), JSON.parse(JSON.stringify(nc)));
    return nc;
  }

  async updateNC(id: string, patch: Partial<NonConformity>): Promise<void> {
    await setDoc(doc(dbFirestore, 'non_conformities', id), patch, { merge: true });
  }

  getStats() {
    const bySeverity: Record<string, number> = {};
    const byStatus: Record<string, number> = {};
    for (const nc of this.ncs) {
      bySeverity[nc.severity] = (bySeverity[nc.severity]||0)+1;
      byStatus[nc.status] = (byStatus[nc.status]||0)+1;
    }
    return { total: this.ncs.length, open: this.getOpenNCs().length, bySeverity, byStatus };
  }
}
export const qmsService = new QmsService();
