/** PROJECTS — Projectos (NOVO). Schema Drizzle. */
import { pgTable, uuid, varchar, text, timestamp, numeric, jsonb, index } from 'drizzle-orm/pg-core';

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 32 }).notNull(),
  name: varchar('name', { length: 256 }).notNull(),
  description: text('description'),
  clientId: varchar('client_id', { length: 128 }),
  contractRef: varchar('contract_ref', { length: 128 }),
  status: varchar('status', { length: 32 }).notNull().default('planeado'),
  startDate: varchar('start_date', { length: 16 }),
  endDate: varchar('end_date', { length: 16 }),
  budgetAoa: numeric('budget_aoa', { precision: 14, scale: 2 }),
  actualCostAoa: numeric('actual_cost_aoa', { precision: 14, scale: 2 }),
  progressPercent: numeric('progress_percent', { precision: 5, scale: 2 }).default('0'),
  managerId: varchar('manager_id', { length: 128 }),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ codeIdx: index('projects_code_idx').on(t.code), statusIdx: index('projects_status_idx').on(t.status) }));

export const projectTasks = pgTable('project_tasks', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull(),
  title: varchar('title', { length: 256 }).notNull(),
  description: text('description'),
  assignedTo: varchar('assigned_to', { length: 128 }),
  status: varchar('status', { length: 32 }).notNull().default('pendente'),
  startDate: varchar('start_date', { length: 16 }),
  dueDate: varchar('due_date', { length: 16 }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
});

export const milestones = pgTable('project_milestones', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull(),
  title: varchar('title', { length: 256 }).notNull(),
  targetDate: varchar('target_date', { length: 16 }),
  achievedDate: varchar('achieved_date', { length: 16 }),
  status: varchar('status', { length: 32 }).notNull().default('planeado'),
});
