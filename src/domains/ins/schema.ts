/**
 * INS — Schema Drizzle para Seguros.
 */
import { pgTable, uuid, varchar, text, numeric, timestamp, jsonb, index } from 'drizzle-orm/pg-core';

export const insurancePolicies = pgTable('insurance_policies', {
  id: uuid('id').primaryKey().defaultRandom(),
  policyNumber: varchar('policy_number', { length: 64 }).notNull(),
  insurer: varchar('insurer', { length: 256 }).notNull(),
  policyType: varchar('policy_type', { length: 64 }).notNull(), // frota|carga|responsabilidade|trabalho
  startDate: varchar('start_date', { length: 16 }).notNull(),
  endDate: varchar('end_date', { length: 16 }).notNull(),
  premiumAoa: numeric('premium_aoa', { precision: 14, scale: 2 }),
  coverageAoa: numeric('coverage_aoa', { precision: 14, scale: 2 }),
  deductibleAoa: numeric('deductible_aoa', { precision: 14, scale: 2 }),
  coveredAssetIds: jsonb('covered_asset_ids'),
  status: varchar('status', { length: 32 }).notNull().default('ativo'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ numberIdx: index('policies_number_idx').on(t.policyNumber), statusIdx: index('policies_status_idx').on(t.status) }));

export const insuranceClaims = pgTable('insurance_claims', {
  id: uuid('id').primaryKey().defaultRandom(),
  claimNumber: varchar('claim_number', { length: 64 }).notNull(),
  policyId: uuid('policy_id'),
  incidentDate: varchar('incident_date', { length: 16 }).notNull(),
  description: text('description').notNull(),
  claimedAmountAoa: numeric('claimed_amount_aoa', { precision: 14, scale: 2 }),
  approvedAmountAoa: numeric('approved_amount_aoa', { precision: 14, scale: 2 }),
  status: varchar('status', { length: 32 }).notNull().default('aberto'),
  evidence: jsonb('evidence'),
  assessmentReport: text('assessment_report'),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ statusIdx: index('claims_status_idx').on(t.status), policyIdx: index('claims_policy_idx').on(t.policyId) }));
