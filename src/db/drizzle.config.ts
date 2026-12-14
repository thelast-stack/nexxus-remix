import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

const sqlHost = process.env['SQL_HOST'];
const sqlDbName = process.env['SQL_DB_NAME'];
const user = process.env['SQL_ADMIN_USER'];
const password = process.env['SQL_ADMIN_PASSWORD'];

if (!sqlHost) throw new Error('SQL_HOST must be set in environment variables.');
if (!sqlDbName) throw new Error('SQL_DB_NAME must be set in environment variables.');
if (!user) throw new Error('SQL_ADMIN_USER must be set in environment variables.');
if (!password) throw new Error('SQL_ADMIN_PASSWORD must be set in environment variables.');

export default defineConfig({
  // Mapa Mestre v2.4 — inclui todos os schemas de domínio + transversal + DW
  schema: [
    './src/db/schema.ts',                    // WMS (legado, padrão de referência)
    './src/shared/audit/schema.ts',          // audit_logs
    './src/shared/workflow/schema.ts',       // workflow_process_instances
    './src/domains/fms/schema.ts',           // invoices (unificado)
    './src/domains/qms/schema.ts',           // qms_policies, qms_non_conformities, qms_audits
    './src/domains/eam/schema.ts',           // eam_assets, eam_asset_movements
    './src/domains/projects/schema.ts',      // projects, project_tasks, project_milestones
    './src/domains/ins/schema.ts',           // ins_policies, ins_claims
    './src/domains/legal/schema.ts',         // legal_contracts, legal_licenses, legal_litigation
    './src/platform/dw/schema.ts',           // Data Warehouse (dim + fact)
  ],
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['public'],
  dbCredentials: {
    host: sqlHost,
    user,
    password,
    database: sqlDbName,
    ssl: false,
  },
  verbose: true,
});
