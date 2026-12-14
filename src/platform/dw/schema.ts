/**
 * Data Warehouse — schema estrela para BI.
 *
 * Separado da fonte operacional (Firestore/Postgres OLTP).
 * ETL nocturno copia dados validados para estas tabelas analíticas.
 * Fonte: Mapa Mestre v2.4 §8 (Armazenamento) — "Data Warehouse separado da fonte operacional".
 */

import { pgTable, uuid, varchar, text, timestamp, numeric, jsonb, index, integer } from 'drizzle-orm/pg-core';

// ============ Tabelas de dimensão (slowly changing dimensions) ============

export const dimDate = pgTable('dw_dim_date', {
  dateKey: integer('date_key').primaryKey(), // YYYYMMDD
  date: varchar('date', { length: 16 }).notNull(),
  day: integer('day').notNull(),
  month: integer('month').notNull(),
  monthName: varchar('month_name', { length: 16 }),
  quarter: integer('quarter').notNull(),
  year: integer('year').notNull(),
  dayOfWeek: integer('day_of_week').notNull(),
  isWeekend: varchar('is_weekend', { length: 8 }),
});

export const dimClient = pgTable('dw_dim_client', {
  id: uuid('id').primaryKey().defaultRandom(),
  clientKey: varchar('client_key', { length: 32 }).notNull().unique(),
  name: varchar('name', { length: 256 }).notNull(),
  taxId: varchar('tax_id', { length: 32 }),
  segment: varchar('segment', { length: 64 }),
  province: varchar('province', { length: 64 }),
  paymentTermsDays: integer('payment_terms_days'),
  validFrom: varchar('valid_from', { length: 16 }),
  validTo: varchar('valid_to', { length: 16 }),
});

export const dimVehicle = pgTable('dw_dim_vehicle', {
  id: uuid('id').primaryKey().defaultRandom(),
  vehicleKey: varchar('vehicle_key', { length: 32 }).notNull().unique(),
  plate: varchar('plate', { length: 16 }),
  model: varchar('model', { length: 64 }),
  type: varchar('type', { length: 32 }),
  ownershipType: varchar('ownership_type', { length: 32 }),
  validFrom: varchar('valid_from', { length: 16 }),
  validTo: varchar('valid_to', { length: 16 }),
});

export const dimDriver = pgTable('dw_dim_driver', {
  id: uuid('id').primaryKey().defaultRandom(),
  driverKey: varchar('driver_key', { length: 32 }).notNull().unique(),
  name: varchar('name', { length: 256 }).notNull(),
  employeeNumber: varchar('employee_number', { length: 32 }),
  validFrom: varchar('valid_from', { length: 16 }),
  validTo: varchar('valid_to', { length: 16 }),
});

export const dimRoute = pgTable('dw_dim_route', {
  id: uuid('id').primaryKey().defaultRandom(),
  routeKey: varchar('route_key', { length: 32 }).notNull().unique(),
  origin: varchar('origin', { length: 128 }),
  destination: varchar('destination', { length: 128 }),
  distanceKm: numeric('distance_km', { precision: 8, scale: 1 }),
  corridor: varchar('corridor', { length: 64 }),
});

export const dimCostCenter = pgTable('dw_dim_cost_center', {
  id: uuid('id').primaryKey().defaultRandom(),
  costCenterKey: varchar('cost_center_key', { length: 32 }).notNull().unique(),
  name: varchar('name', { length: 128 }).notNull(),
  department: varchar('department', { length: 64 }),
});

// ============ Tabelas de factos ============

export const factTrips = pgTable('dw_fact_trips', {
  id: uuid('id').primaryKey().defaultRandom(),
  dateKey: integer('date_key').notNull(),
  clientId: uuid('client_id'),
  vehicleId: uuid('vehicle_id'),
  driverId: uuid('driver_id'),
  routeId: uuid('route_id'),
  costCenterId: uuid('cost_center_id'),
  orderNumber: varchar('order_number', { length: 64 }),
  cargoType: varchar('cargo_type', { length: 32 }),
  distanceKm: numeric('distance_km', { precision: 8, scale: 1 }),
  weightTon: numeric('weight_ton', { precision: 8, scale: 2 }),
  freightRevenueAoa: numeric('freight_revenue_aoa', { precision: 14, scale: 2 }),
  fuelCostAoa: numeric('fuel_cost_aoa', { precision: 14, scale: 2 }),
  tollCostAoa: numeric('toll_cost_aoa', { precision: 14, scale: 2 }),
  driverCostAoa: numeric('driver_cost_aoa', { precision: 14, scale: 2 }),
  maintenanceCostAoa: numeric('maintenance_cost_aoa', { precision: 14, scale: 2 }),
  totalCostAoa: numeric('total_cost_aoa', { precision: 14, scale: 2 }),
  marginAoa: numeric('margin_aoa', { precision: 14, scale: 2 }),
  marginPercent: numeric('margin_percent', { precision: 5, scale: 2 }),
  deliveredOnTime: varchar('delivered_on_time', { length: 8 }),
  durationHours: numeric('duration_hours', { precision: 6, scale: 1 }),
}, (t) => ({
  dateIdx: index('dw_fact_trips_date_idx').on(t.dateKey),
  clientIdx: index('dw_fact_trips_client_idx').on(t.clientId),
  vehicleIdx: index('dw_fact_trips_vehicle_idx').on(t.vehicleId),
  driverIdx: index('dw_fact_trips_driver_idx').on(t.driverId),
}));

export const factInvoices = pgTable('dw_fact_invoices', {
  id: uuid('id').primaryKey().defaultRandom(),
  dateKey: integer('date_key').notNull(),
  clientId: uuid('client_id'),
  documentNumber: varchar('document_number', { length: 64 }),
  documentType: varchar('document_type', { length: 8 }),
  grossTotalAoa: numeric('gross_total_aoa', { precision: 14, scale: 2 }),
  taxTotalAoa: numeric('tax_total_aoa', { precision: 14, scale: 2 }),
  netTotalAoa: numeric('net_total_aoa', { precision: 14, scale: 2 }),
  withholdingAoa: numeric('withholding_aoa', { precision: 14, scale: 2 }),
  payableAoa: numeric('payable_aoa', { precision: 14, scale: 2 }),
  paidAmountAoa: numeric('paid_amount_aoa', { precision: 14, scale: 2 }),
  paymentStatus: varchar('payment_status', { length: 32 }),
  paidDateKey: integer('paid_date_key'),
}, (t) => ({
  dateIdx: index('dw_fact_invoices_date_idx').on(t.dateKey),
  clientIdx: index('dw_fact_invoices_client_idx').on(t.clientId),
  statusIdx: index('dw_fact_invoices_status_idx').on(t.paymentStatus),
}));

export const factFuel = pgTable('dw_fact_fuel', {
  id: uuid('id').primaryKey().defaultRandom(),
  dateKey: integer('date_key').notNull(),
  vehicleId: uuid('vehicle_id'),
  driverId: uuid('driver_id'),
  liters: numeric('liters', { precision: 10, scale: 2 }),
  costAoa: numeric('cost_aoa', { precision: 14, scale: 2 }),
  pricePerLiter: numeric('price_per_liter', { precision: 8, scale: 2 }),
  odometerKm: integer('odometer_km'),
  station: varchar('station', { length: 128 }),
}, (t) => ({
  dateIdx: index('dw_fact_fuel_date_idx').on(t.dateKey),
  vehicleIdx: index('dw_fact_fuel_vehicle_idx').on(t.vehicleId),
}));

export const factMaintenance = pgTable('dw_fact_maintenance', {
  id: uuid('id').primaryKey().defaultRandom(),
  dateKey: integer('date_key').notNull(),
  vehicleId: uuid('vehicle_id'),
  costCenterId: uuid('cost_center_id'),
  orderNumber: varchar('order_number', { length: 64 }),
  type: varchar('type', { length: 32 }),
  costAoa: numeric('cost_aoa', { precision: 14, scale: 2 }),
  partsCostAoa: numeric('parts_cost_aoa', { precision: 14, scale: 2 }),
  laborCostAoa: numeric('labor_cost_aoa', { precision: 14, scale: 2 }),
  durationHours: numeric('duration_hours', { precision: 6, scale: 1 }),
}, (t) => ({
  dateIdx: index('dw_fact_maintenance_date_idx').on(t.dateKey),
  vehicleIdx: index('dw_fact_maintenance_vehicle_idx').on(t.vehicleId),
}));

export const factPayroll = pgTable('dw_fact_payroll', {
  id: uuid('id').primaryKey().defaultRandom(),
  dateKey: integer('date_key').notNull(),
  driverId: uuid('driver_id'),
  costCenterId: uuid('cost_center_id'),
  grossSalaryAoa: numeric('gross_salary_aoa', { precision: 14, scale: 2 }),
  irtAoa: numeric('irt_aoa', { precision: 14, scale: 2 }),
  inssEmployeeAoa: numeric('inss_employee_aoa', { precision: 14, scale: 2 }),
  inssEmployerAoa: numeric('inss_employer_aoa', { precision: 14, scale: 2 }),
  netSalaryAoa: numeric('net_salary_aoa', { precision: 14, scale: 2 }),
}, (t) => ({
  dateIdx: index('dw_fact_payroll_date_idx').on(t.dateKey),
  driverIdx: index('dw_fact_payroll_driver_idx').on(t.driverId),
}));
