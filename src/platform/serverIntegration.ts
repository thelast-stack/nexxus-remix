/**
 * Server integration helper — como montar os routers novos em server.ts.
 *
 * Este ficheiro mostra o padrão recomendado para integrar auth + audit
 * nos endpoints existentes do server.ts sem os quebrar imediatamente.
 *
 * Estratégia strangler-fig:
 *   1. Importar este helper em server.ts
 *   2. Montar os routers novos (messages, fms, etc.) antes dos handlers antigos
 *   3. Os handlers antigos podem ser removidos incrementalmente
 *
 * Exemplo de uso em server.ts (adicionar no topo, depois dos imports actuais):
 *
 *   import { mountAuthedRouters } from './src/platform/serverIntegration';
 *   mountAuthedRouters(app);
 *
 * Depois remover progressivamente os handlers antigos correspondentes.
 */

import type { Express } from 'express';
import { messagesRouter } from '../shared/messaging/routes';
import { fmsRouter } from '../domains/fms/router';
import { requireAuth } from '../shared/auth/middleware';
import { auditMiddleware } from '../shared/audit/middleware';

/**
 * Monta todos os routers que já usam requireAuth + audit.
 * Deve ser chamado ANTES dos handlers antigos para que as novas rotas
 * tenham prioridade.
 */
export function mountAuthedRouters(app: Express): void {
  // Messages — substitui os 4 handlers RAM em server.ts (A.3 resolvido)
  app.use('/api/messages', messagesRouter);

  // FMS — facturas unificadas (A.1: consolida invoices + agtInvoices)
  app.use('/api/invoices', fmsRouter);

  // Futuros routers (a adicionar nas próximas fases):
  // app.use('/api/clients', clientsRouter);     // CRM — Fase 1
  // app.use('/api/orders', ordersRouter);       // TMS — Fase 1
  // app.use('/api/people', peopleRouter);       // HRMS — Fase 1 (A.2)
  // app.use('/api/vehicles', vehiclesRouter);   // FLEET — Fase 1
  // app.use('/api/work-orders', workOrdersRouter); // CMMS — Fase 2
  // app.use('/api/fuel', fuelRouter);           // FUEL — Fase 2
  // app.use('/api/incidents', incidentsRouter); // HSE — Fase 3
  // app.use('/api/quality', qualityRouter);     // QMS — Fase 3 (NOVO)
  // app.use('/api/assets', assetsRouter);       // EAM — Fase 3 (NOVO)
  // app.use('/api/projects', projectsRouter);   // PROJECTS — Fase 3 (NOVO)
  // app.use('/api/insurance', insuranceRouter); // INS — Fase 3 (NOVO)
}

/**
 * Aplica requireAuth a um endpoint individual (para adopção gradual).
 *
 * Exemplo:
 *   app.post('/api/tts', protectEndpoint('CTRL', 'create'), ttsHandler);
 */
export function protectEndpoint(domain: Parameters<typeof auditMiddleware>[0], action: Parameters<typeof auditMiddleware>[2]) {
  return [requireAuth, auditMiddleware(domain, 'endpoint', action)];
}

/**
 * Lista de endpoints do server.ts actual que NÃO têm auth
 * e devem ser protegidos gradualmente.
 *
 * Cada item indica: método, path, domínio Mapa Mestre, acção, e o
 * estado de migração.
 */
export const ENDPOINTS_TO_PROTECT = [
  { method: 'GET',  path: '/api/health',           domain: 'CORE',  action: 'read',   status: 'optional',  notes: 'pode ficar sem auth (health check)' },
  { method: 'POST', path: '/api/tts',              domain: 'CORE',  action: 'create', status: 'pending',    notes: 'sintetiza voz — usado por Director AI' },
  { method: 'POST', path: '/api/ai/test-ollama',   domain: 'CORE',  action: 'create', status: 'optional',  notes: 'diagnóstico — sem dados sensíveis' },
  { method: 'POST', path: '/api/ai/director-reason', domain: 'CTRL', action: 'create', status: 'pending',   notes: 'IA Director — acede a snapshot financeiro' },
  { method: 'POST', path: '/api/ocr/receipt',      domain: 'TMS',   action: 'create', status: 'pending',    notes: 'OCR de talões — usado pela app motorista' },
] as const;

/**
 * Lista de handlers antigos que podem ser REMOVIDOS depois de
 * mountAuthedRouters() ser chamado.
 */
export const HANDLERS_TO_REMOVE = [
  // Messages (A.3 — resolvido por messagesRouter)
  'GET /api/messages',
  'POST /api/messages/send',
  'POST /api/messages/sync',
  'POST /api/messages/read',
  // Invoices (A.1 — substituído por fmsRouter em /api/invoices)
  // Nota: os serviços legados (billingService, agtBillingService) continuam
  // a ser usados pelo fmsRouter internamente. A UI deve migrar para
  // /api/invoices/* gradualmente.
] as const;
