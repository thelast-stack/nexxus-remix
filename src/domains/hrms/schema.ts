/**
 * HRMS — Schema Drizzle para pessoas unificadas.
 */

import {
  pgTable,
  uuid,
  varchar,
  text,
  numeric,
  timestamp,
  jsonb,
  boolean,
  index,
} from 'drizzle-orm/pg-core';

export const people = pgTable(
  'people',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    // Identificação
    employeeNumber: varchar('employee_number', { length: 32 }),
    name: varchar('name', { length: 256 }).notNull(),
    taxId: varchar('tax_id', { length: 32 }),
    email: varchar('email', { length: 256 }),
    phone: varchar('phone', { length: 32 }),
    avatarInitials: varchar('avatar_initials', { length: 4 }),

    // Papéis
    roles: jsonb('roles').notNull(), // PersonRole[]
    primaryRole: varchar('primary_role', { length: 32 }).notNull(),
    roleTitle: varchar('role_title', { length: 128 }),
    department: varchar('department', { length: 128 }),
    status: varchar('status', { length: 32 }).notNull().default('ativo'),

    // RH
    contractType: varchar('contract_type', { length: 32 }),
    hireDate: varchar('hire_date', { length: 16 }),
    baseSalaryAoa: numeric('base_salary_aoa', { precision: 12, scale: 2 }),
    iban: varchar('iban', { length: 64 }),
    bankName: varchar('bank_name', { length: 128 }),
    hasSystemAccess: boolean('has_system_access'),
    medicalExamExpiryDate: varchar('medical_exam_expiry', { length: 16 }),

    // Motorista
    licenseNumber: varchar('license_number', { length: 64 }),
    licenseExpiryDate: varchar('license_expiry', { length: 16 }),
    tachographCardNumber: varchar('tachograph_card', { length: 64 }),
    cardExpiryDate: varchar('card_expiry', { length: 16 }),
    camExpiryDate: varchar('cam_expiry', { length: 16 }),
    assignedVehicleId: varchar('assigned_vehicle_id', { length: 128 }),
    driverStatus: varchar('driver_status', { length: 32 }),
    drivingHoursToday: numeric('driving_hours_today', { precision: 4, scale: 1 }),
    drivingHoursWeekly: numeric('driving_hours_weekly', { precision: 5, scale: 1 }),
    restTimeHoursToday: numeric('rest_hours_today', { precision: 4, scale: 1 }),
    safetyScore: numeric('safety_score', { precision: 5, scale: 1 }),

    // Competências
    skills: jsonb('skills'), // string[]
    certifications: jsonb('certifications'), // Array<{name, issuedAt, expiresAt, issuer}>

    // Migração
    sourceCollection: varchar('source_collection', { length: 32 }),
    legacyDriverId: varchar('legacy_driver_id', { length: 128 }),
    legacyEmployeeId: varchar('legacy_employee_id', { length: 128 }),
    migratedAt: timestamp('migrated_at', { withTimezone: true }),
  },
  (table) => ({
    employeeNumberIdx: index('people_employee_number_idx').on(table.employeeNumber),
    taxIdIdx: index('people_tax_id_idx').on(table.taxId),
    primaryRoleIdx: index('people_primary_role_idx').on(table.primaryRole),
    statusIdx: index('people_status_idx').on(table.status),
    departmentIdx: index('people_department_idx').on(table.department),
  })
);

export type PersonRecord = typeof people.$inferSelect;
export type NewPersonRecord = typeof people.$inferInsert;
