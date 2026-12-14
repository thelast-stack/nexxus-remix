/**
 * CRM — Serviço de clientes (facade).
 * Delega para clientService legado durante a transição.
 */
import { clientService, type ClientCustomer } from '../../services/clientService';
import type { ClientQuery, ClientStats } from './types';

export function getAllClients(): ClientCustomer[] {
  return clientService.getAll();
}

export function getClientById(id: string): ClientCustomer | undefined {
  return clientService.getById(id);
}

export function getClientByTaxId(taxId: string): ClientCustomer | undefined {
  return clientService.getByTaxId(taxId);
}

export function queryClients(query: ClientQuery): ClientCustomer[] {
  let clients = clientService.getAll();
  if (query.segment) clients = clients.filter((c) => c.segment === query.segment);
  if (query.status) clients = clients.filter((c) => c.status === query.status);
  if (query.province) clients = clients.filter((c) => c.province === query.province);
  if (query.search) {
    const q = query.search.toLowerCase();
    clients = clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.tradeName?.toLowerCase().includes(q) ||
        c.taxId.includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }
  return clients;
}

export function getClientStats(): ClientStats {
  const clients = clientService.getAll();
  const bySegment: Record<string, number> = {};
  let active = 0;
  let blocked = 0;
  let totalCreditLimitAoa = 0;

  for (const c of clients) {
    bySegment[c.segment] = (bySegment[c.segment] || 0) + 1;
    if (c.status === 'ativo') active++;
    if (c.status === 'bloqueado') blocked++;
    totalCreditLimitAoa += c.creditLimitAoa;
  }

  return {
    total: clients.length,
    active,
    blocked,
    bySegment,
    totalCreditLimitAoa,
  };
}

export function createClient(params: Parameters<typeof clientService.createClient>[0]) {
  return clientService.createClient(params);
}

export function updateClient(id: string, data: Partial<ClientCustomer>) {
  return clientService.updateClient(id, data);
}

export function deleteClient(id: string) {
  return clientService.deleteClient(id);
}

export function toggleClientStatus(id: string) {
  return clientService.toggleStatus(id);
}
