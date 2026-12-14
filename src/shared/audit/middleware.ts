/**
 * Audit middleware — regista todas as escritas em audit_logs.
 *
 * Deve ser montado DEPOIS de requireAuth e ANTES do handler final.
 * Captura: método, path, body (para create/update), res.locals (before/after).
 *
 * Uso:
 *   router.post('/invoices',
 *     requireAuth,
 *     requirePermission('FMS', 'create'),
 *     auditMiddleware('FMS', 'invoices'),
 *     createInvoiceHandler
 *   );
 */

import type { Request, Response, NextFunction } from 'express';
import { db } from '../../db';
import { auditLogs } from './schema';
import type { AuthRequest } from '../auth/middleware';
import type { CrudAction, DomainCode } from '../auth/permissions';

/**
 * Middleware que regista a acção no audit_logs.
 * O handler deve popular res.locals.auditBefore (valor anterior) e res.locals.auditAfter (valor novo).
 */
export function auditMiddleware(
  domain: DomainCode,
  entity: string,
  action: CrudAction,
  options?: { extractEntityId?: (req: Request) => string }
) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    // Capturar o body antes do handler (para create/update)
    const requestBody = req.method !== 'GET' ? redactSensitive(req.body) : undefined;

    // Interceptar o final da resposta para registar o audit
    const originalSend = res.send.bind(res);
    res.send = (body: unknown): Response => {
      // Só registar se a resposta foi bem-sucedida (2xx)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const entityId =
          options?.extractEntityId?.(req) ??
          (req.params['id'] as string | undefined) ??
          (typeof body === 'object' && body !== null && 'id' in body
            ? String((body as { id: unknown }).id)
            : 'unknown');

        // Não aguardar — fire and forget (não bloqueia a resposta)
        void recordAudit({
          userId: req.user?.uid ?? 'unknown',
          userRole: req.user?.role as string | undefined,
          domain,
          action,
          entity,
          entityId,
          method: req.method,
          path: req.originalUrl || req.path,
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
          before: res.locals.auditBefore,
          after: res.locals.auditAfter ?? requestBody,
          changes: res.locals.auditChanges,
          reason: req.headers['x-audit-reason'] as string | undefined,
          correlationId: (req.headers['x-correlation-id'] as string | undefined) ??
            res.locals.correlationId,
        }).catch((err) => {
          console.error('[audit] Falha ao registar audit log:', err);
        });
      }

      return originalSend(body);
    };

    next();
  };
}

/**
 * Regista um log de auditoria directamente (para uso fora do middleware Express).
 */
export async function recordAudit(input: {
  userId: string;
  userRole?: string;
  domain: DomainCode;
  action: CrudAction;
  entity: string;
  entityId: string;
  method?: string;
  path?: string;
  ipAddress?: string;
  userAgent?: string;
  before?: unknown;
  after?: unknown;
  changes?: unknown;
  reason?: string;
  correlationId?: string;
}): Promise<void> {
  await db.insert(auditLogs).values({
    userId: input.userId,
    userRole: input.userRole,
    domain: input.domain,
    action: input.action,
    entity: input.entity,
    entityId: input.entityId,
    method: input.method,
    path: input.path,
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
    before: input.before,
    after: input.after,
    changes: input.changes,
    reason: input.reason,
    correlationId: input.correlationId,
  });
}

/**
 * Remove campos sensíveis (senhas, tokens) antes de registar.
 * Mantém referências (iban, nif) porque são necessárias para auditoria fiscal.
 */
function redactSensitive(body: unknown): unknown {
  if (!body || typeof body !== 'object') return body;
  const REDACT_KEYS = ['password', 'token', 'secret', 'apiKey', 'api_key'];
  if (Array.isArray(body)) return body.map(redactSensitive);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body as Record<string, unknown>)) {
    if (REDACT_KEYS.some((rk) => k.toLowerCase().includes(rk))) {
      out[k] = '[REDACTED]';
    } else if (typeof v === 'object' && v !== null) {
      out[k] = redactSensitive(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}
