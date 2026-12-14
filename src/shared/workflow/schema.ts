/**
 * Workflow persistence schema — Drizzle.
 *
 * Persiste instâncias de processo em curso para que sobrevivam a reinícios.
 */

import { pgTable, uuid, varchar, jsonb, timestamp, integer, index } from 'drizzle-orm/pg-core';

export const processInstances = pgTable(
  'workflow_process_instances',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    processCode: varchar('process_code', { length: 16 }).notNull(), // PR-01, PR-02, ...
    entityType: varchar('entity_type', { length: 64 }).notNull(), // order, trip, work_order, ...
    entityId: varchar('entity_id', { length: 128 }).notNull(),
    currentState: varchar('current_state', { length: 64 }).notNull(),
    data: jsonb('data'), // dados adicionais do processo
    history: jsonb('history'), // array de transições
    initiatedBy: varchar('initiated_by', { length: 128 }), // userId
    initiatedByRole: varchar('initiated_by_role', { length: 64 }),
    status: varchar('status', { length: 32 }).notNull().default('active'), // active | completed | cancelled
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    processIdx: index('workflow_pi_process_idx').on(table.processCode),
    entityIdx: index('workflow_pi_entity_idx').on(table.entityType, table.entityId),
    statusIdx: index('workflow_pi_status_idx').on(table.status),
    stateIdx: index('workflow_pi_state_idx').on(table.currentState),
  })
);

export type ProcessInstanceRecord = typeof processInstances.$inferSelect;
export type NewProcessInstanceRecord = typeof processInstances.$inferInsert;
