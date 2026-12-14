/**
 * Server integration helper — como montar os routers novos em server.ts.
 *
 * Este ficheiro mostra o padrão recomendado para integrar auth + audit
 * nos endpoints existentes do server.ts sem os quebrar imediatamente.
 *
 * Estratégia strangler-fig:
 *   1. Importar este helper em server.ts
 *   2. Montar os routers novos (messages, etc.) antes dos handlers antigos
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
import { requireAuth } from '../shared/auth/middleware';
import { auditMiddleware } from '../shared/audit/middleware';

/**
 * Monta todos os routers que já usam requireAuth + audit.
 * Deve ser chamado ANTES dos handlers antigos para que as novas rotas
 * tenham prioridade.
 */
export function mountAuthedRouters(app: Express): void {
  // Messages — substitui os 4 handlers RAM em server.ts
  app.use('/api/messages', messagesRouter);

  // Futuros routers (a adicionar nas próximas fases):
  // app.use('/api/clients', clientsRouter);
  // app.use('/api/orders', ordersRouter);
  // app.use('/api/invoices', invoicesRouter);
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
  { method: 'GET',  path: '/api/health',           domain: 'CORE',  action: 'read',   status: 'pending',  notes: 'pode ficar sem auth (health check)' },
  { method: 'POST', path: '/api/tts',              domain: 'CORE',  action: 'create', status: 'pending',  notes: 'sintetiza voz para qualquer chamador' },
  { method: 'POST', path: '/api/ai/test-ollama',   domain: 'CORE',  action: 'create', status: 'pending',  notes: 'testa conectividade — sem dados sensíveis' },
  { method: 'POST', path: '/api/ai/director-reason', domain: 'CTRL', action: 'create', status: 'pending', notes: 'IA Director — acede a snapshot financeiro' },
  { method: 'POST', path: '/api/ocr/receipt',      domain: 'TMS',   action: 'create', status: 'pending',  notes: 'OCR de talões — usado pela app motorista' },
] as const;

/**
 * Lista de handlers antigos de /api/messages que podem ser REMOVIDOS
 * depois de mountAuthedRouters() ser chamado.
 */
export const HANDLERS_TO_REMOVE = [
  'GET /api/messages',
  'POST /api/messages/send',
  'POST /api/messages/sync',
  'POST /api/messages/read',
] as const;
