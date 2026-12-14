/**
 * Audit service — query API para auditoria e controlo.
 *
 * Fornece funções para consultar logs, gerar relatórios e exportar.
 * Acesso restrito a papéis de auditoria (ver permissions.ts).
 */

import { and, eq, desc, gte, lte, ilike, sql } from 'drizzle-orm';
import { db } from '../../db';
import { auditLogs } from './schema';
import type { DomainCode } from '../auth/permissions';
import type { CrudAction } from '../auth/permissions';

export interface AuditQuery {
  domain?: DomainCode;
  entity?: string;
  entityId?: string;
  userId?: string;
  action?: CrudAction;
  from?: Date;
  to?: Date;
  search?: string; // busca em path/reason
  limit?: number;
  offset?: number;
}

export async function queryAuditLogs(query: AuditQuery) {
  const conditions = [];
  if (query.domain) conditions.push(eq(auditLogs.domain, query.domain));
  if (query.entity) conditions.push(eq(auditLogs.entity, query.entity));
  if (query.entityId) conditions.push(eq(auditLogs.entityId, query.entityId));
  if (query.userId) conditions.push(eq(auditLogs.userId, query.userId));
  if (query.action) conditions.push(eq(auditLogs.action, query.action));
  if (query.from) conditions.push(gte(auditLogs.createdAt, query.from));
  if (query.to) conditions.push(lte(auditLogs.createdAt, query.to));
  if (query.search) {
    conditions.push(ilike(auditLogs.path, `%${query.search}%`));
  }

  const limit = query.limit ?? 100;
  const offset = query.offset ?? 0;

  return db
    .select()
    .from(auditLogs)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Histórico completo de uma entidade (para trilho de auditoria).
 */
export async function getEntityHistory(
  domain: DomainCode,
  entity: string,
  entityId: string,
  limit = 100
) {
  return db
    .select()
    .from(auditLogs)
    .where(
      and(
        eq(auditLogs.domain, domain),
        eq(auditLogs.entity, entity),
        eq(auditLogs.entityId, entityId)
      )
    )
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);
}

/**
 * Estatísticas agregadas por domínio/acção (para dashboard de auditoria).
 */
export async function getAuditStats(from: Date, to: Date) {
  return db
    .select({
      domain: auditLogs.domain,
      action: auditLogs.action,
      count: sql<number>`count(*)::int`,
      uniqueUsers: sql<number>`count(distinct ${auditLogs.userId})::int`,
    })
    .from(auditLogs)
    .where(and(gte(auditLogs.createdAt, from), lte(auditLogs.createdAt, to)))
    .groupBy(auditLogs.domain, auditLogs.action)
    .orderBy(desc(sql`count(*)`));
}
