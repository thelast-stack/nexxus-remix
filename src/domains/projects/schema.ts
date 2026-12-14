/**
 * PROJECTS — Schema Drizzle para Projectos.
 */
import { pgTable, uuid, varchar, text, numeric, timestamp, jsonb, index } from 'drizzle-orm/pg-core';

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectCode: varchar('project_code', { length: 32 }).notNull(),
  name: varchar('name', { length: 256 }).notNull(),
  description: text('description'),
  clientId: varchar('client_id', { length: 128 }),
  contractRef: varchar('contract_ref', { length: 128 }),
  projectManager: varchar('project_manager', { length: 128 }),
  startDate: varchar('start_date', { length: 16 }),
  endDate: varchar('end_date', { length: 16 }),
  budgetAoa: numeric('budget_aoa', { precision: 14, scale: 2 }),
  actualCostAoa: numeric('actual_cost_aoa', { precision: 14, scale: 2 }),
  progressPercent: numeric('progress_percent', { precision: 5, scale: 2 }),
  status: varchar('status', { length: 32 }).notNull().default('planeado'),
  phases: jsonb('phases'),
  milestones: jsonb('milestones'),
  risks: jsonb('risks'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ codeIdx: index('projects_code_idx').on(t.projectCode), statusIdx: index('projects_status_idx').on(t.status), clientIdx: index('projects_client_idx').on(t.clientId) }));
