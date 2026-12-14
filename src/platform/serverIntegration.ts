/**
 * Server integration helper — monta todos os routers com auth.
 *
 * 11 routers correspondentes aos 19 domínios do Mapa Mestre.
 * (Alguns domínios como CORE/TMS/WMS/CMMS/HSE/FUEL/DMS/CTRL
 * ainda usam serviços legados e serão migrados gradualmente.)
 */

import type { Express } from 'express';
import { messagesRouter } from '../shared/messaging/routes';
import { fmsRouter } from '../domains/fms/router';
import { crmRouter } from '../domains/crm/router';
import { fleetRouter } from '../domains/fleet/router';
import { hrmsRouter } from '../domains/hrms/router';
import { procurementRouter } from '../domains/procurement/router';
import { qmsRouter } from '../domains/qms/router';
import { eamRouter } from '../domains/eam/router';
import { projectsRouter } from '../domains/projects/router';
import { insRouter } from '../domains/ins/router';
import { legalRouter } from '../domains/legal/router';
import { biRouter } from '../domains/bi/router';
import { requireAuth } from '../shared/auth/middleware';
import { auditMiddleware } from '../shared/audit/middleware';

export function mountAuthedRouters(app: Express): void {
  // Transversal
  app.use('/api/messages', messagesRouter);

  // Domínios migrados (Fase 1)
  app.use('/api/invoices', fmsRouter);
  app.use('/api/clients', crmRouter);
  app.use('/api/fleet', fleetRouter);
  app.use('/api/people', hrmsRouter);
  app.use('/api/procurement', procurementRouter);

  // Novos domínios (Fase 3)
  app.use('/api/quality', qmsRouter);
  app.use('/api/assets', eamRouter);
  app.use('/api/projects', projectsRouter);
  app.use('/api/insurance', insRouter);
  app.use('/api/legal', legalRouter);

  // BI (Fase 4)
  app.use('/api/bi', biRouter);
}

export function protectEndpoint(domain: Parameters<typeof auditMiddleware>[0], action: Parameters<typeof auditMiddleware>[2]) {
  return [requireAuth, auditMiddleware(domain, 'endpoint', action)];
}
