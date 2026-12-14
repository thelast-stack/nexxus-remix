/**
 * EAM — Serviço de Activos.
 */
import { dbFirestore } from '../../services/firebase';
import { collection, doc, getDocs, setDoc, onSnapshot } from 'firebase/firestore';

export interface Asset {
  id: string; assetCode: string; name: string; assetClass?: string;
  location?: string; responsible?: string; costCenter?: string;
  acquisitionDate?: string; acquisitionValueAoa?: number; currentValueAoa?: number;
  depreciationRate?: number; status: 'ativo'|'inativo'|'abatido'|'manutencao';
  linkedVehicleId?: string; createdAt: string;
}

class EamService {
  private assets: Asset[] = [];
  private listeners = new Set<() => void>();
  private initialized = false;

  constructor() { this.init().catch(() => {}); }

  private async init() {
    if (this.initialized) return; this.initialized = true;
    try {
      onSnapshot(collection(dbFirestore, 'assets'), (snap) => {
        this.assets = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Asset);
        this.listeners.forEach((cb) => cb());
      });
    } catch {}
  }

  subscribe(cb: () => void) { this.listeners.add(cb); return () => this.listeners.delete(cb); }
  getAll(): Asset[] { return [...this.assets]; }
  getById(id: string): Asset | undefined { return this.assets.find((a) => a.id === id); }
  getByClass(cls: string): Asset[] { return this.assets.filter((a) => a.assetClass === cls); }

  async create(data: Omit<Asset, 'id'|'assetCode'|'createdAt'>): Promise<Asset> {
    const asset: Asset = { ...data, id: `ast-${Date.now()}`, assetCode: `AST-${String(this.assets.length+1).padStart(4,'0')}`, createdAt: new Date().toISOString() };
    await setDoc(doc(dbFirestore, 'assets', asset.id), JSON.parse(JSON.stringify(asset)));
    return asset;
  }

  async update(id: string, patch: Partial<Asset>): Promise<void> {
    await setDoc(doc(dbFirestore, 'assets', id), patch, { merge: true });
  }

  getStats() {
    const byClass: Record<string, number> = {};
    let totalValue = 0;
    for (const a of this.assets) {
      if (a.assetClass) byClass[a.assetClass] = (byClass[a.assetClass]||0)+1;
      totalValue += a.currentValueAoa || a.acquisitionValueAoa || 0;
    }
    return { total: this.assets.length, byClass, totalValueAoa: totalValue };
  }
}
export const eamService = new EamService();
