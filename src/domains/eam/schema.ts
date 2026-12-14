/**
 * EAM — Schema Drizzle para Activos.
 */
import { pgTable, uuid, varchar, text, numeric, timestamp, jsonb, index } from 'drizzle-orm/pg-core';

export const assets = pgTable('assets', {
  id: uuid('id').primaryKey().defaultRandom(),
  assetCode: varchar('asset_code', { length: 32 }).notNull(),
  name: varchar('name', { length: 256 }).notNull(),
  assetClass: varchar('asset_class', { length: 64 }),
  location: varchar('location', { length: 256 }),
  responsible: varchar('responsible', { length: 128 }),
  costCenter: varchar('cost_center', { length: 64 }),
  acquisitionDate: varchar('acquisition_date', { length: 16 }),
  acquisitionValueAoa: numeric('acquisition_value_aoa', { precision: 14, scale: 2 }),
  currentValueAoa: numeric('current_value_aoa', { precision: 14, scale: 2 }),
  depreciationRate: numeric('depreciation_rate', { precision: 5, scale: 2 }),
  status: varchar('status', { length: 32 }).notNull().default('ativo'),
  linkedVehicleId: varchar('linked_vehicle_id', { length: 128 }),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ codeIdx: index('assets_code_idx').on(t.assetCode), classIdx: index('assets_class_idx').on(t.assetClass), statusIdx: index('assets_status_idx').on(t.status) }));

export const assetInventories = pgTable('asset_inventories', {
  id: uuid('id').primaryKey().defaultRandom(),
  inventoryNumber: varchar('inventory_number', { length: 32 }).notNull(),
  startDate: varchar('start_date', { length: 16 }),
  endDate: varchar('end_date', { length: 16 }),
  status: varchar('status', { length: 32 }).notNull().default('planeado'),
  counts: jsonb('counts'),
  differences: jsonb('differences'),
  createdBy: varchar('created_by', { length: 128 }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
