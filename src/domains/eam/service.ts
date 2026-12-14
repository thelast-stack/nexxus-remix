/** EAM — Serviço de Activos. */
export interface Asset { id: string; code: string; name: string; class?: string; category?: string; location?: string; responsible?: string; costCenter?: string; acquisitionCost?: number; currentValue?: number; depreciationRate?: number; accumulatedDepreciation?: number; netBookValue?: number; status: string; linkedVehicleId?: string; }
const assets: Asset[] = [];
export const eamService = {
  async getAssets() { return assets; },
  async getAssetById(id: string) { return assets.find(a => a.id === id); },
  async createAsset(a: Omit<Asset, 'id'>) { const na = { ...a, id: `ast-${Date.now()}`, status: a.status || 'ativo' }; assets.push(na); return na; },
  async updateAsset(id: string, patch: Partial<Asset>) { const a = assets.find(x => x.id === id); if (a) Object.assign(a, patch); return a; },
  async depreciate(id: string, amount: number) { const a = assets.find(x => x.id === id); if (a) { a.accumulatedDepreciation = (a.accumulatedDepreciation||0) + amount; a.netBookValue = (a.currentValue||0) - (a.accumulatedDepreciation||0); } return a; },
};
export default eamService;
