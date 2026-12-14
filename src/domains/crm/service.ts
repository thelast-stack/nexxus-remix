/**
 * CRM — Serviço de clientes.
 *
 * Migra clientService.ts para o domínio CRM.
 * Fonte: Firestore 'clients' (mantida).
 */

import { clientService, type ClientCustomer } from '../../services/clientService';

export { type ClientCustomer } from '../../services/clientService';

export async function getAllClients(): Promise<ClientCustomer[]> {
  return clientService.getAll();
}

export async function getClientById(id: string): Promise<ClientCustomer | undefined> {
  return clientService.getById(id);
}

export async function getClientByTaxId(taxId: string): Promise<ClientCustomer | undefined> {
  return clientService.getByTaxId(taxId);
}

export async function createClient(params: Parameters<typeof clientService.createClient>[0]): Promise<ClientCustomer> {
  return clientService.createClient(params);
}

export async function updateClient(id: string, data: Partial<Omit<ClientCustomer, 'id' | 'createdAt'>>): Promise<ClientCustomer> {
  return clientService.updateClient(id, data);
}

export async function deleteClient(id: string): Promise<boolean> {
  return clientService.deleteClient(id);
}

export async function toggleClientStatus(id: string): Promise<ClientCustomer> {
  return clientService.toggleStatus(id);
}

export function suggestNextClientCode(): string {
  return clientService.suggestNextCode();
}
