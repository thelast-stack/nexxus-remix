/** LEGAL — Jurídico (expandido). Schema Drizzle. */
import { pgTable, uuid, varchar, text, timestamp, jsonb, index } from 'drizzle-orm/pg-core';

export const legalContracts = pgTable('legal_contracts', {
  id: uuid('id').primaryKey().defaultRandom(),
  contractNumber: varchar('contract_number', { length: 64 }).notNull(),
  title: varchar('title', { length: 256 }).notNull(),
  type: varchar('type', { length: 64 }).notNull(),
  counterparty: varchar('counterparty', { length: 256 }).notNull(),
  counterpartyTaxId: varchar('counterparty_tax_id', { length: 32 }),
  startDate: varchar('start_date', { length: 16 }),
  endDate: varchar('end_date', { length: 16 }),
  value: text('value'),
  status: varchar('status', { length: 32 }).notNull().default('rascunho'),
  approvedBy: varchar('approved_by', { length: 128 }),
  approvedAt: timestamp('approved_at', { withTimezone: true }),
  clauses: jsonb('clauses'),
  documentRef: varchar('document_ref', { length: 256 }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ numIdx: index('legal_contracts_number_idx').on(t.contractNumber), statusIdx: index('legal_contracts_status_idx').on(t.status) }));

export const licenses = pgTable('legal_licenses', {
  id: uuid('id').primaryKey().defaultRandom(),
  licenseNumber: varchar('license_number', { length: 64 }).notNull(),
  type: varchar('type', { length: 64 }).notNull(),
  issuer: varchar('issuer', { length: 256 }),
  issueDate: varchar('issue_date', { length: 16 }),
  expiryDate: varchar('expiry_date', { length: 16 }),
  status: varchar('status', { length: 32 }).notNull().default('ativo'),
  linkedEntityRef: varchar('linked_entity_ref', { length: 128 }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const litigation = pgTable('legal_litigation', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseNumber: varchar('case_number', { length: 64 }).notNull(),
  title: varchar('title', { length: 256 }).notNull(),
  description: text('description'),
  counterparty: varchar('counterparty', { length: 256 }),
  court: varchar('court', { length: 256 }),
  status: varchar('status', { length: 32 }).notNull().default('aberto'),
  amountInDispute: text('amount_in_dispute'),
  openedAt: varchar('opened_at', { length: 16 }),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  outcome: text('outcome'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
