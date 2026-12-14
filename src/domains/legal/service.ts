/** LEGAL — Serviço (expandido). */
export interface LegalContract { id: string; contractNumber: string; title: string; type: string; counterparty: string; startDate?: string; endDate?: string; status: string; approvedBy?: string; }
export interface LegalLicense { id: string; licenseNumber: string; type: string; issuer?: string; issueDate?: string; expiryDate?: string; status: string; }
const contracts: LegalContract[] = [];
const licensesList: LegalLicense[] = [];
export const legalService = {
  async getContracts() { return contracts; },
  async createContract(c: Omit<LegalContract, 'id'>) { const nc = { ...c, id: `ctr-${Date.now()}`, status: c.status || 'rascunho' }; contracts.push(nc); return nc; },
  async approveContract(id: string, approvedBy: string) { const c = contracts.find(x => x.id === id); if (c) { c.status = 'aprovado'; c.approvedBy = approvedBy; } return c; },
  async getLicenses() { return licensesList; },
  async createLicense(l: Omit<LegalLicense, 'id'>) { const nl = { ...l, id: `lic-${Date.now()}`, status: l.status || 'ativo' }; licensesList.push(nl); return nl; },
  async getExpiringLicenses(days: number = 30): Promise<LegalLicense[]> {
    const now = new Date(); const limit = new Date(now.getTime() + days * 86400000);
    return licensesList.filter(l => l.expiryDate && new Date(l.expiryDate) <= limit && l.status === 'ativo');
  },
};
export default legalService;
