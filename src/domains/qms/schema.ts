/**
 * QMS — Schema Drizzle para Qualidade.
 */
import { pgTable, uuid, varchar, text, numeric, timestamp, jsonb, index } from 'drizzle-orm/pg-core';

export const qualityPolicies = pgTable('quality_policies', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 32 }).notNull(),
  title: varchar('title', { length: 256 }).notNull(),
  description: text('description'),
  version: varchar('version', { length: 16 }),
  status: varchar('status', { length: 32 }).notNull().default('ativo'),
  approvedBy: varchar('approved_by', { length: 128 }),
  approvedAt: timestamp('approved_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const nonConformities = pgTable('non_conformities', {
  id: uuid('id').primaryKey().defaultRandom(),
  ncNumber: varchar('nc_number', { length: 32 }).notNull(),
  title: varchar('title', { length: 256 }).notNull(),
  description: text('description').notNull(),
  sourceDomain: varchar('source_domain', { length: 32 }),
  severity: varchar('severity', { length: 16 }).notNull(), // baixa|media|alta|critica
  status: varchar('status', { length: 32 }).notNull().default('aberta'),
  rootCause: text('root_cause'),
  correctiveAction: text('corrective_action'),
  assignedTo: varchar('assigned_to', { length: 128 }),
  dueDate: varchar('due_date', { length: 16 }),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  efficacyVerified: jsonb('efficacy_verified'),
  createdBy: varchar('created_by', { length: 128 }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ statusIdx: index('nc_status_idx').on(t.status), severityIdx: index('nc_severity_idx').on(t.severity) }));

export const qualityAudits = pgTable('quality_audits', {
  id: uuid('id').primaryKey().defaultRandom(),
  auditNumber: varchar('audit_number', { length: 32 }).notNull(),
  type: varchar('type', { length: 32 }).notNull(), // interna|externa
  scope: text('scope'),
  auditor: varchar('auditor', { length: 128 }),
  scheduledAt: timestamp('scheduled_at', { withTimezone: true }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  findings: jsonb('findings'),
  status: varchar('status', { length: 32 }).notNull().default('planeada'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
