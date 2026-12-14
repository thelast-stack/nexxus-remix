/**
 * Server integration helper — como montar os routers novos em server.ts.
 */

import type { Express } from 'express';
import { messagesRouter } from '../shared/messaging/routes';
import { fmsRouter } from '../domains/fms/router';
import { crmRouter } from '../domains/crm/router';
import { fleetRouter } from '../domains/fleet/router';
import { hrmsRouter } from '../domains/hrms/router';
import { procurementRouter } from '../domains/procurement/router';
import { requireAuth } from '../shared/auth/middleware';
import { auditMiddleware } from '../shared/audit/middleware';

export function mountAuthedRouters(app: Express): void {
  app.use('/api/messages', messagesRouter);
  app.use('/api/invoices', fmsRouter);
  app.use('/api/clients', crmRouter);
  app.use('/api/fleet', fleetRouter);
  app.use('/api/people', hrmsRouter);
  app.use('/api/procurement', procurementRouter);
}

export function protectEndpoint(domain: Parameters<typeof auditMiddleware>[0], action: Parameters<typeof auditMiddleware>[2]) {
  return [requireAuth, auditMiddleware(domain, 'endpoint', action)];
}
