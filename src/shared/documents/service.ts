/**
 * DMS — Serviço de gestão documental.
 * Repositório transversal com versionamento, classificação e retenção.
 */
import { dbFirestore } from '../firebase';
import { collection, doc, getDocs, setDoc, query, where, onSnapshot, deleteDoc } from 'firebase/firestore';
import type { ManagedDocument, DocumentType } from './types';

class DocumentService {
  private docs: ManagedDocument[] = [];
  private listeners = new Set<() => void>();
  private initialized = false;

  constructor() {
    this.init().catch(() => {});
  }

  private async init() {
    if (this.initialized) return;
    this.initialized = true;
    try {
      onSnapshot(collection(dbFirestore, 'documents'), (snap) => {
        this.docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ManagedDocument);
        this.listeners.forEach((cb) => cb());
      });
    } catch {}
  }

  subscribe(cb: () => void) { this.listeners.add(cb); return () => this.listeners.delete(cb); }

  getAll(): ManagedDocument[] { return [...this.docs]; }

  getById(id: string): ManagedDocument | undefined {
    return this.docs.find((d) => d.id === id);
  }

  getByEntity(entityType: string, entityId: string): ManagedDocument[] {
    return this.docs.filter((d) => d.linkedEntityType === entityType && d.linkedEntityId === entityId);
  }

  getByType(type: DocumentType): ManagedDocument[] {
    return this.docs.filter((d) => d.type === type);
  }

  async create(data: Omit<ManagedDocument, 'id' | 'version' | 'createdAt' | 'status'> & { status?: ManagedDocument['status'] }): Promise<ManagedDocument> {
    const doc_: ManagedDocument = {
      ...data,
      id: `doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      version: 1,
      status: data.status || 'rascunho',
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(dbFirestore, 'documents', doc_.id), JSON.parse(JSON.stringify(doc_)), { merge: true });
    return doc_;
  }

  async update(id: string, patch: Partial<ManagedDocument>, updatedBy: string): Promise<ManagedDocument | undefined> {
    const existing = this.getById(id);
    if (!existing) return undefined;
    const updated: ManagedDocument = {
      ...existing,
      ...patch,
      version: existing.version + 1,
      updatedBy,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(dbFirestore, 'documents', id), JSON.parse(JSON.stringify(updated)), { merge: true });
    return updated;
  }

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(dbFirestore, 'documents', id));
  }

  async addSignature(id: string, sig: { userId: string; userName: string; role: string }): Promise<ManagedDocument | undefined> {
    const existing = this.getById(id);
    if (!existing) return undefined;
    const signatures = [...(existing.signatures || []), { ...sig, signedAt: new Date().toISOString() }];
    return this.update(id, { signatures }, sig.userId);
  }
}

export const documentService = new DocumentService();
