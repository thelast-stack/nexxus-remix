/** QMS — Qualidade (NOVO). Schema Drizzle. */
import { pgTable, uuid, varchar, text, timestamp, jsonb, numeric, index } from 'drizzle-orm/pg-core';

export const policies = pgTable('qms_policies', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 32 }).notNull(),
  title: varchar('title', { length: 256 }).notNull(),
  description: text('description'),
  version: varchar('version', { length: 16 }).notNull().default('1.0'),
  status: varchar('status', { length: 32 }).notNull().default('publicado'),
  approvedBy: varchar('approved_by', { length: 128 }),
  approvedAt: timestamp('approved_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ codeIdx: index('qms_policies_code_idx').on(t.code) }));

export const nonConformities = pgTable('qms_non_conformities', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 32 }).notNull(),
  title: varchar('title', { length: 256 }).notNull(),
  description: text('description').notNull(),
  source: varchar('source', { length: 32 }).notNull(),
  severity: varchar('severity', { length: 16 }).notNull().default('media'),
  status: varchar('status', { length: 32 }).notNull().default('aberta'),
  rootCause: text('root_cause'),
  correctiveAction: text('corrective_action'),
  assignedTo: varchar('assigned_to', { length: 128 }),
  dueDate: varchar('due_date', { length: 16 }),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  efficacyVerified: varchar('efficacy_verified', { length: 16 }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  statusIdx: index('qms_nc_status_idx').on(t.status),
  sourceIdx: index('qms_nc_source_idx').on(t.source),
}));

export const audits = pgTable('qms_audits', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 32 }).notNull(),
  type: varchar('type', { length: 32 }).notNull(),
  scope: text('scope').notNull(),
  auditor: varchar('auditor', { length: 128 }),
  startDate: varchar('start_date', { length: 16 }),
  endDate: varchar('end_date', { length: 16 }),
  status: varchar('status', { length: 32 }).notNull().default('planeada'),
  findings: jsonb('findings'),
  report: text('report'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
