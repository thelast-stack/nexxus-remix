/**
 * DMS — Gestão documental transversal.
 *
 * Repositório versionado com metadados, retenção e permissões.
 */

export interface DocumentRecord {
  id: string;
  type: string; // contrato, factura, guia, pod, certificado, etc.
  title: string;
  description?: string;
  fileUrl?: string; // URL no Storage/Firestore
  fileSize?: number;
  mimeType?: string;
  version: number;
  status: 'rascunho' | 'publicado' | 'arquivado';
  classification: 'publico' | 'interno' | 'confidencial' | 'restrito';
  retentionDays?: number;
  expiresAt?: string;
  ownerUserId: string;
  ownerRole: string;
  linkedEntityType?: string; // order, invoice, vehicle, person, etc.
  linkedEntityId?: string;
  tags?: string[];
  createdAt: string;
  updatedAt?: string;
  publishedAt?: string;
}

export interface DocumentVersion {
  version: number;
  fileUrl: string;
  uploadedBy: string;
  uploadedAt: string;
  checksum?: string;
  notes?: string;
}

export const dmsService = {
  async createDocument(doc: Omit<DocumentRecord, 'id' | 'version' | 'createdAt'>): Promise<DocumentRecord> {
    const newDoc: DocumentRecord = {
      ...doc,
      id: `doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      version: 1,
      createdAt: new Date().toISOString(),
    };
    // Persistir em Firestore 'documents'
    return newDoc;
  },

  async getDocuments(filter?: Partial<Pick<DocumentRecord, 'type' | 'linkedEntityType' | 'linkedEntityId' | 'status'>>): Promise<DocumentRecord[]> {
    // Ler de Firestore 'documents' com filtros
    return [];
  },

  async getDocumentById(id: string): Promise<DocumentRecord | null> {
    return null;
  },

  async publishVersion(id: string, fileUrl: string, uploadedBy: string, notes?: string): Promise<DocumentRecord | null> {
    // Incrementar versão, marcar como publicado
    return null;
  },

  async archiveDocument(id: string): Promise<DocumentRecord | null> {
    return null;
  },
};

export default dmsService;
