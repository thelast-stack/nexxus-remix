/** INS — Serviço de Seguros. */
export interface InsurancePolicy { id: string; policyNumber: string; insurer: string; type: string; insuredAssetType?: string; insuredAssetRef?: string; premiumAoa?: number; startDate?: string; endDate?: string; status: string; }
export interface InsuranceClaim { id: string; claimNumber: string; policyId: string; date: string; description: string; amountClaimed?: number; amountApproved?: number; status: string; }
const policies: InsurancePolicy[] = [];
const claims: InsuranceClaim[] = [];
export const insService = {
  async getPolicies() { return policies; },
  async getPolicyById(id: string) { return policies.find(p => p.id === id); },
  async createPolicy(p: Omit<InsurancePolicy, 'id'>) { const np = { ...p, id: `pol-${Date.now()}`, status: p.status || 'ativo' }; policies.push(np); return np; },
  async getClaims() { return claims; },
  async createClaim(c: Omit<InsuranceClaim, 'id'>) { const nc = { ...c, id: `clm-${Date.now()}`, status: c.status || 'aberto' }; claims.push(nc); return nc; },
  async resolveClaim(id: string, amountApproved: number) { const c = claims.find(x => x.id === id); if (c) { c.amountApproved = amountApproved; c.status = 'resolvido'; } return c; },
};
export default insService;
