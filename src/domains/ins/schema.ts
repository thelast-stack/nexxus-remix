/** INS — Seguros (NOVO). Schema Drizzle. */
import { pgTable, uuid, varchar, text, timestamp, numeric, jsonb, boolean, index } from 'drizzle-orm/pg-core';

export const insurancePolicies = pgTable('ins_policies', {
  id: uuid('id').primaryKey().defaultRandom(),
  policyNumber: varchar('policy_number', { length: 64 }).notNull(),
  insurer: varchar('insurer', { length: 256 }).notNull(),
  type: varchar('type', { length: 64 }).notNull(),
  insuredAssetType: varchar('insured_asset_type', { length: 64 }),
  insuredAssetRef: varchar('insured_asset_ref', { length: 128 }),
  coverage: jsonb('coverage'),
  premiumAoa: numeric('premium_aoa', { precision: 14, scale: 2 }),
  deductible: numeric('deductible', { precision: 14, scale: 2 }),
  startDate: varchar('start_date', { length: 16 }),
  endDate: varchar('end_date', { length: 16 }),
  status: varchar('status', { length: 32 }).notNull().default('ativo'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ numIdx: index('ins_policies_number_idx').on(t.policyNumber), statusIdx: index('ins_policies_status_idx').on(t.status) }));

export const insuranceClaims = pgTable('ins_claims', {
  id: uuid('id').primaryKey().defaultRandom(),
  claimNumber: varchar('claim_number', { length: 64 }).notNull(),
  policyId: uuid('policy_id').notNull(),
  date: varchar('date', { length: 16 }).notNull(),
  description: text('description').notNull(),
  amountClaimed: numeric('amount_claimed', { precision: 14, scale: 2 }),
  amountApproved: numeric('amount_approved', { precision: 14, scale: 2 }),
  status: varchar('status', { length: 32 }).notNull().default('aberto'),
  incidentRef: varchar('incident_ref', { length: 128 }),
  evidence: jsonb('evidence'),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
