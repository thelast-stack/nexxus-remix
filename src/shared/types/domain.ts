/**
 * DomainInterface — contrato que cada domínio funcional publica.
 *
 * Fonte: Mapa Mestre v2.4 §4 (Arquitectura funcional).
 *
 * Cada um dos 19 domínios implementa esta interface em `src/domains/<code>/index.ts`.
 * Outros domínios consomem apenas o que está exportado aqui — nunca acedem
 * directamente às tabelas internas de outro domínio.
 */

import type { Role } from '../auth/roles';
import type { DomainCode } from '../auth/permissions';

export interface DomainInterface {
  /** Código curto (CORE, CRM, TMS, ...) — deve corresponder a DomainCode em permissions.ts */
  code: DomainCode;

  /** Nome completo (ex.: 'Comercial e clientes') */
  name: string;

  /** Descrição curta */
  description: string;

  /** Dono funcional (texto do Mapa Mestre, ex.: 'Direcção Comercial') */
  owner: string;

  /** Papel do dono funcional (ex.: 'commercial_director') */
  ownerRole: Role;

  /** Responsabilidades principais (lista do Mapa Mestre) */
  responsibilities: string[];

  /** Informação que o domínio possui (entidades mestras) */
  owns: string[];

  /** Informação que o domínio conssume de outros (com indicação da origem) */
  consumes: Array<{
    from: DomainCode;
    data: string;
    via: 'service' | 'event' | 'shared_table';
  }>;

  /** Informação que o domínio emite para outros */
  emits: Array<{
    to: DomainCode;
    data: string;
    via: 'service' | 'event' | 'shared_table';
  }>;

  /** Fronteira funcional — o que NÃO faz */
  boundary: string;

  /** Estado de migração: qual fase do plano strangler-fig */
  migrationPhase: 0 | 1 | 2 | 3 | 4;

  /** Estado actual: 'new' (não existe), 'legacy' (em src/services), 'migrated' (em src/domains) */
  status: 'new' | 'legacy' | 'migrated';

  /** Serviço legado correspondente (se status === 'legacy') */
  legacyService?: string;

  /** Componente UI correspondente (se existir) */
  legacyComponent?: string;
}
