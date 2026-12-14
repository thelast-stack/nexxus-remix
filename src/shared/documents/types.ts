/**
 * DMS — Tipos de gestão documental.
 * Mapa Mestre §4 — DMS transversal.
 */
export type DocumentType =
  | 'contrato' | 'factura' | 'guia_transporte' | 'pod' | 'factura_fornecedor'
  | 'ordem_compra' | 'ordem_trabalho' | 'inspecao' | 'certificado' | 'apolice'
  | 'procuracao' | 'licenca' | 'relatorio' | 'fotografia' | 'outro';

export type DocumentStatus = 'rascunho' | 'em_revisao' | 'aprovado' | 'publicado' | 'arquivado' | 'obsoleto';

export interface ManagedDocument {
  id: string;
  type: DocumentType;
  title: string;
  description?: string;
  fileUrl?: string;
  fileName?: string;
  mimeType?: string;
  fileSizeBytes?: number;
  /** Entidade a que este documento está ligado. */
  linkedEntityType?: string; // 'invoice', 'order', 'vehicle', 'person', 'supplier'
  linkedEntityId?: string;
  /** Classificação de confidencialidade. */
  classification: 'publico' | 'interno' | 'confidencial' | 'restrito';
  /** Metadados adicionais. */
  metadata?: Record<string, unknown>;
  version: number;
  status: DocumentStatus;
  /** Política de retenção (anos). */
  retentionYears?: number;
  /** Data a partir da qual o documento pode ser eliminado. */
  expiresAt?: string;
  createdBy: string;
  createdByName?: string;
  createdAt: string;
  updatedBy?: string;
  updatedAt?: string;
  /** Assinaturas/validações. */
  signatures?: Array<{
    userId: string;
    userName: string;
    signedAt: string;
    role: string;
  }>;
}
