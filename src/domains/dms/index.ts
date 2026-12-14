/**
 * DMS — Gestão documental
 * Dono funcional: Gestão Documental / donos dos processos
 * Migração: Fase 2 (construir repositório versionado)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const DMS_DOMAIN: DomainInterface = {
  code: 'DMS',
  name: 'Gestão documental',
  description: 'Repositório e governação transversal do ciclo de vida documental',
  owner: 'Gestão Documental / donos dos processos',
  ownerRole: 'it_director',
  responsibilities: [
    'Classificar documentos, definir metadados, versões, permissões e retenção',
    'Controlar criação, revisão, aprovação, publicação, arquivo e pesquisa',
    'Associar evidências a clientes, viagens, activos, trabalhadores, compras e processos',
    'Preservar integridade, histórico de acesso e eliminação autorizada',
  ],
  owns: ['documentos', 'tipos', 'versões', 'metadados', 'classificações', 'retenção', 'assinaturas/validações', 'histórico de acesso'],
  consumes: [
    { from: 'TMS', data: 'documentos operacionais', via: 'event' },
    { from: 'WMS', data: 'documentos', via: 'event' },
    { from: 'FMS', data: 'facturas/contratos', via: 'event' },
    { from: 'HRMS', data: 'contratos/documentos', via: 'event' },
  ],
  emits: [
    { to: 'CTRL', data: 'alertas de revisão/vencimento', via: 'event' },
  ],
  boundary: 'Não é proprietário do conteúdo funcional. O dono do processo responde pela exactidão, aprovação e classificação do documento.',
  migrationPhase: 2,
  status: 'legacy',
  legacyService: 'src/services/pdfExportService.ts, src/services/transportDocumentService.ts',
  legacyComponent: 'src/components/modals/TransportDocumentsModal.tsx, src/components/modals/PdfExportCenterModal.tsx',
};
