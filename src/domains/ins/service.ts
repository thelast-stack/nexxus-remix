/**
 * INS — Serviço de Seguros.
 */
import { dbFirestore } from '../../services/firebase';
import { collection, doc, getDocs, setDoc, onSnapshot } from 'firebase/firestore';

export interface InsurancePolicy {
  id: string; policyNumber: string; insurer: string; policyType: string;
  startDate: string; endDate: string; premiumAoa?: number; coverageAoa?: number;
  deductibleAoa?: number; coveredAssetIds?: string[]; status: 'ativo'|'expirado'|'cancelado'; createdAt: string;
}
export interface InsuranceClaim {
  id: string; claimNumber: string; policyId?: string; incidentDate: string;
  description: string; claimedAmountAoa?: number; approvedAmountAoa?: number;
  status: 'aberto'|'em_avaliacao'|'aprovado'||'rejeitado'|'pago'; createdAt: string;
}

class InsService {
  private policies: InsurancePolicy[] = [];
  private claims: InsuranceClaim[] = [];
  private listeners = new Set<() => void>();
  private initialized = false;

  constructor() { this.init().catch(() => {}); }

  private async init() {
    if (this.initialized) return; this.initialized = true;
    try {
      onSnapshot(collection(dbFirestore, 'insurance_policies'), (snap) => {
        this.policies = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as InsurancePolicy);
        this.listeners.forEach((cb) => cb());
      });
      onSnapshot(collection(dbFirestore, 'insurance_claims'), (snap) => {
        this.claims = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as InsuranceClaim);
        this.listeners.forEach((cb) => cb());
      });
    } catch {}
  }

  subscribe(cb: () => void) { this.listeners.add(cb); return () => this.listeners.delete(cb); }
  getAllPolicies(): InsurancePolicy[] { return [...this.policies]; }
  getAllClaims(): InsuranceClaim[] { return [...this.claims]; }
  getPolicyById(id: string): InsurancePolicy | undefined { return this.policies.find((p) => p.id === id); }
  getActivePolicies(): InsurancePolicy[] { return this.policies.filter((p) => p.status === 'ativo'); }
  getExpiringSoon(days = 30): InsurancePolicy[] {
    const limit = new Date(); limit.setDate(limit.getDate() + days);
    return this.policies.filter((p) => { const end = new Date(p.endDate); return end <= limit && p.status === 'ativo'; });
  }

  async createPolicy(data: Omit<InsurancePolicy, 'id'|'createdAt'>): Promise<InsurancePolicy> {
    const p: InsurancePolicy = { ...data, id: `pol-${Date.now()}`, createdAt: new Date().toISOString() };
    await setDoc(doc(dbFirestore, 'insurance_policies', p.id), JSON.parse(JSON.stringify(p)));
    return p;
  }

  async createClaim(data: Omit<InsuranceClaim, 'id'|'claimNumber'|'createdAt'>): Promise<InsuranceClaim> {
    const c: InsuranceClaim = { ...data, id: `clm-${Date.now()}`, claimNumber: `CLM-2026-${String(this.claims.length+1).padStart(4,'0')}`, createdAt: new Date().toISOString() };
    await setDoc(doc(dbFirestore, 'insurance_claims', c.id), JSON.parse(JSON.stringify(c)));
    return c;
  }

  getStats() {
    return { totalPolicies: this.policies.length, activePolicies: this.getActivePolicies().length, expiringSoon: this.getExpiringSoon().length, openClaims: this.claims.filter((c) => c.status === 'aberto'||c.status === 'em_avaliacao').length, totalClaims: this.claims.length };
  }
}
export const insService = new InsService();
