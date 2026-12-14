/** QMS — Serviço de Qualidade. */
import type { DomainCode } from '../auth/permissions';

export interface QualityPolicy { id: string; code: string; title: string; description?: string; version: string; status: string; }
export interface NonConformity { id: string; code: string; title: string; description: string; source: string; severity: 'baixa'|'media'|'alta'|'critica'; status: string; rootCause?: string; correctiveAction?: string; assignedTo?: string; dueDate?: string; }
export interface QualityAudit { id: string; code: string; type: string; scope: string; auditor?: string; status: string; }

const policies: QualityPolicy[] = [];
const ncs: NonConformity[] = [];
const audits: QualityAudit[] = [];

export const qmsService = {
  async getPolicies() { return policies; },
  async createPolicy(p: Omit<QualityPolicy, 'id'>) { const np = { ...p, id: `pol-${Date.now()}` }; policies.push(np); return np; },
  async getNonConformities() { return ncs; },
  async createNonConformity(nc: Omit<NonConformity, 'id'>) { const nnc = { ...nc, id: `nc-${Date.now()}`, status: 'aberta' }; ncs.push(nnc); return nnc; },
  async resolveNonConformity(id: string, correctiveAction: string) { const nc = ncs.find(n => n.id === id); if (nc) { nc.correctiveAction = correctiveAction; nc.status = 'resolvida'; } return nc; },
  async getAudits() { return audits; },
};
export default qmsService;
