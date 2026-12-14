/** EAM — Activos (NOVO). Schema Drizzle. */
import { pgTable, uuid, varchar, text, timestamp, numeric, jsonb, boolean, index } from 'drizzle-orm/pg-core';

export const assets = pgTable('eam_assets', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 32 }).notNull(),
  name: varchar('name', { length: 256 }).notNull(),
  class: varchar('class', { length: 64 }),
  category: varchar('category', { length: 64 }),
  location: varchar('location', { length: 256 }),
  responsible: varchar('responsible', { length: 128 }),
  costCenter: varchar('cost_center', { length: 32 }),
  acquisitionDate: varchar('acquisition_date', { length: 16 }),
  acquisitionCost: numeric('acquisition_cost', { precision: 14, scale: 2 }),
  currentValue: numeric('current_value', { precision: 14, scale: 2 }),
  depreciationRate: numeric('depreciation_rate', { precision: 5, scale: 2 }),
  accumulatedDepreciation: numeric('accumulated_depreciation', { precision: 14, scale: 2 }),
  netBookValue: numeric('net_book_value', { precision: 14, scale: 2 }),
  status: varchar('status', { length: 32 }).notNull().default('ativo'),
  linkedVehicleId: varchar('linked_vehicle_id', { length: 128 }),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  codeIdx: index('eam_assets_code_idx').on(t.code),
  classIdx: index('eam_assets_class_idx').on(t.class),
  statusIdx: index('eam_assets_status_idx').on(t.status),
}));

export const assetMovements = pgTable('eam_asset_movements', {
  id: uuid('id').primaryKey().defaultRandom(),
  assetId: uuid('asset_id').notNull(),
  type: varchar('type', { length: 32 }).notNull(),
  fromLocation: varchar('from_location', { length: 256 }),
  toLocation: varchar('to_location', { length: 256 }),
  fromResponsible: varchar('from_responsible', { length: 128 }),
  toResponsible: varchar('to_responsible', { length: 128 }),
  reason: text('reason'),
  authorizedBy: varchar('authorized_by', { length: 128 }),
  date: timestamp('date', { withTimezone: true }).notNull(),
});
