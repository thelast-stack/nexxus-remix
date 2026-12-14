/**
 * CRM — Tipos do domínio Comercial e Clientes.
 * Re-export do ClientCustomer definido em clientService.ts legado.
 */
export type { ClientCustomer } from '../../services/clientService';

/** Filtros de consulta para clientes. */
export interface ClientQuery {
  segment?: string;
  status?: string;
  province?: string;
  search?: string;
}

/** Estatísticas de clientes para Dashboard. */
export interface ClientStats {
  total: number;
  active: number;
  blocked: number;
  bySegment: Record<string, number>;
  totalCreditLimitAoa: number;
}
