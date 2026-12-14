/**
 * Audit schema — Drizzle / Postgres
 *
 * Tabela imutável que regista todas as escritas em todos os domínios.
 * Fonte: Mapa Mestre §12 (Regras de arquitectura — Propriedade e integridade):
 *   "Movimentos de stock, caixa e contabilidade têm trilho de auditoria."
 *   "Documentos confirmados são corrigidos por estorno, nota ou processo formal."
 */

import { pgTable, uuid, varchar, jsonb, timestamp, text, index } from 'drizzle-orm/pg-core';

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    // Quem
    userId: varchar('user_id', { length: 128 }).notNull(), // Firebase uid
    userRole: varchar('user_role', { length: 64 }), // papel no momento da acção

    // O quê
    domain: varchar('domain', { length: 32 }).notNull(), // CORE, CRM, TMS, ...
    action: varchar('action', { length: 16 }).notNull(), // create | read | update | delete | approve
    entity: varchar('entity', { length: 128 }).notNull(), // nome da tabela/colecção
    entityId: varchar('entity_id', { length: 128 }).notNull(),

    // Como
    method: varchar('method', { length: 8 }), // GET, POST, PUT, DELETE
    path: text('path'), // endpoint chamado
    ipAddress: varchar('ip_address', { length: 64 }),
    userAgent: text('user_agent'),

    // O quê mudou
    before: jsonb('before'), // valor anterior (update/delete)
    after: jsonb('after'), // valor novo (create/update)
    changes: jsonb('changes'), // diff resumido { field: { old, new } }

    // Contexto
    reason: text('reason'), // motivo (ex.: " correcção factura 2026/001")
    correlationId: varchar('correlation_id', { length: 128 }), // liga a um processo/workflow

    // Quando
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index('audit_logs_user_id_idx').on(table.userId),
    domainIdx: index('audit_logs_domain_idx').on(table.domain),
    entityIdx: index('audit_logs_entity_idx').on(table.entity, table.entityId),
    createdIdx: index('audit_logs_created_at_idx').on(table.createdAt),
    correlationIdx: index('audit_logs_correlation_id_idx').on(table.correlationId),
  })
);

export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;
