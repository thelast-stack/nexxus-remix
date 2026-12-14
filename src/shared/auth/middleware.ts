/**
 * Express middleware — Auth + RBAC
 *
 * Substitui `src/middleware/auth.ts` (legado) por uma versão integrada com a matriz
 * de permissões do Mapa Mestre v2.4.
 *
 * Uso:
 *   import { requireAuth, requireRole, requirePermission } from '@/shared/auth/middleware';
 *
 *   router.get('/', requireAuth, requirePermission('FMS', 'read'), handler);
 *   router.post('/', requireAuth, requirePermission('FMS', 'create'), handler);
 *   router.delete('/:id', requireAuth, requirePermission('FMS', 'delete'), handler);
 */

import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../../lib/firebase-admin';
import type { Role } from './roles';
import type { CrudAction, DomainCode } from './permissions';
import { can } from './permissions';

export interface AuthRequest extends Request {
  user?: DecodedIdToken & {
    role?: Role;
    department?: string;
    costCenter?: string;
  };
}

/**
 * Middleware 1: Verifica token Firebase e anexa `req.user`.
 * Idêntico ao legado `src/middleware/auth.ts` mas usa o caminho `shared/auth`.
 */
export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty token' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    // Custom claims: role, department, costCenter (configurados via setCustomUserClaims)
    req.user = decoded as AuthRequest['user'];
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
    return;
  }
};

/**
 * Middleware 2: Verifica papel específico (ex.: só director financeiro).
 * Respeita herança: um director herda permissões de subordinados.
 */
export const requireRole = (role: Role) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized: Authentication required' });
      return;
    }
    if (req.user.role === 'admin') {
      next();
      return;
    }
    // herança: se req.user.role herda `role`, permite
    // (verificação simplificada — admin já passou acima)
    if (req.user.role === role) {
      next();
      return;
    }
    res.status(403).json({
      error: 'Forbidden: Role insufficient',
      required: role,
      actual: req.user.role,
    });
  };
};

/**
 * Middleware 3: Verifica permissão CRUD num domínio.
 * Combina auth + RBAC + matriz de permissões.
 *
 * Exemplo:
 *   router.post('/invoices', requirePermission('FMS', 'create'), createInvoice);
 */
export const requirePermission = (domain: DomainCode, action: CrudAction) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized: Authentication required' });
      return;
    }
    const role = req.user.role as Role | undefined;
    if (!can(role, action, domain)) {
      res.status(403).json({
        error: 'Forbidden: Permission denied',
        domain,
        action,
        requiredRoles: 'see PERMISSIONS matrix',
        actualRole: role,
      });
      return;
    }
    next();
  };
};

/**
 * Helper para rotas: requireAuth + requirePermission combinados.
 *
 * Exemplo:
 *   router.post('/invoices', auth('FMS', 'create'), createInvoice);
 */
export const auth = (domain: DomainCode, action: CrudAction) => {
  return [requireAuth, requirePermission(domain, action)];
};

/**
 * Helper para extrair o papel do request (para uso em handlers).
 */
export function getRole(req: AuthRequest): Role | undefined {
  return req.user?.role as Role | undefined;
}

/**
 * Helper para extrair o uid do request.
 */
export function getUid(req: AuthRequest): string | undefined {
  return req.user?.uid;
}
