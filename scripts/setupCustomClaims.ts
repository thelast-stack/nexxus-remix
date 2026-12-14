/**
 * Script: configurar custom claims Firebase (role, department, costCenter)
 * para todos os utilizadores.
 *
 * Fonte: Mapa Mestre §7 (Permissões, segregação e aprovações).
 *
 * Como usar:
 *   bun run scripts/setupCustomClaims.ts
 *
 * O script lista todos os utilizadores Firebase e, para cada um,
 * permite atribuir um papel via prompt interactivo OU via ficheiro
 * de mapeamento (scripts/users-roles.json).
 *
 * Após atribuição, o middleware requireAuth consegue ler
 * req.user.role e a matriz de permissões aplica-se.
 */

import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type ListUsersResult } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';
import firebaseConfig from '../firebase-applet-config.json';

// Inicializar Firebase Admin
const appName = 'nexxus-claims-setup';
const app = getApps().find((a) => a.name === appName) ?? initializeApp(
  { projectId: firebaseConfig.projectId },
  appName
);
const adminAuth = getAuth(app);

interface UserRoleMapping {
  email: string;
  role: string;
  department?: string;
  costCenter?: string;
}

const MAPPING_FILE = path.join(__dirname, 'users-roles.json');

async function listAllUsers(): Promise<Array<{ uid: string; email?: string; displayName?: string }>> {
  const users: Array<{ uid: string; email?: string; displayName?: string }> = [];
  let pageToken: string | undefined;

  do {
    const result: ListUsersResult = await adminAuth.listUsers(1000, pageToken);
    for (const u of result.users) {
      users.push({ uid: u.uid, email: u.email || undefined, displayName: u.displayName || undefined });
    }
    pageToken = result.pageToken;
  } while (pageToken);

  return users;
}

function loadMappingFile(): Map<string, UserRoleMapping> {
  if (!fs.existsSync(MAPPING_FILE)) {
    return new Map();
  }
  const raw = fs.readFileSync(MAPPING_FILE, 'utf-8');
  const parsed: UserRoleMapping[] = JSON.parse(raw);
  return new Map(parsed.map((m) => [m.email.toLowerCase(), m]));
}

function prompt(rl: readline.Interface, question: string): Promise<string> {
  return new Promise((resolve) => rl.question(question, (answer) => resolve(answer.trim())));
}

async function interactiveAssign(
  user: { uid: string; email?: string; displayName?: string },
  rl: readline.Interface
): Promise<UserRoleMapping | null> {
  console.log(`\nUtilizador: ${user.email || user.uid} (${user.displayName || 'sem nome'})`);
  const role = await prompt(rl, '  Papel (ex.: operations_manager, finance_director, driver, viewer) [Enter = saltar]: ');
  if (!role) return null;

  const department = await prompt(rl, '  Departamento [opcional, Enter = saltar]: ');
  const costCenter = await prompt(rl, '  Centro de custo [opcional, Enter = saltar]: ');

  return {
    email: user.email || user.uid,
    role,
    department: department || undefined,
    costCenter: costCenter || undefined,
  };
}

async function main() {
  console.log('=== NEXXUS ERP — Setup Custom Claims ===');
  console.log('Fonte: Mapa Mestre v2.4 §7\n');

  const users = await listAllUsers();
  console.log(`Encontrados ${users.length} utilizador(es) Firebase.\n`);

  if (users.length === 0) {
    console.log('Nenhum utilizador encontrado. Verifica a configuração Firebase.');
    return;
  }

  const mapping = loadMappingFile();
  const useFile = mapping.size > 0;

  if (useFile) {
    console.log(`Ficheiro de mapeamento encontrado: ${MAPPING_FILE} (${mapping.size} entradas)`);
  } else {
    console.log('Sem ficheiro de mapeamento — modo interactivo.');
    console.log('Para modo batch, cria scripts/users-roles.json com:');
    console.log('  [{ "email": "director@nexxus.ao", "role": "director_general", "department": "DIRECCAO", "costCenter": "CC-001" }, ...]');
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  let assigned = 0;
  const newMappings: UserRoleMapping[] = [];

  for (const user of users) {
    let mapping_entry: UserRoleMapping | null = null;

    if (useFile && user.email) {
      mapping_entry = mapping.get(user.email.toLowerCase()) || null;
    }

    if (!mapping_entry) {
      mapping_entry = await interactiveAssign(user, rl);
      if (mapping_entry) newMappings.push(mapping_entry);
    }

    if (!mapping_entry) {
      console.log(`  -> Saltado: ${user.email || user.uid}`);
      continue;
    }

    try {
      await adminAuth.setCustomUserClaims(user.uid, {
        role: mapping_entry.role,
        department: mapping_entry.department,
        costCenter: mapping_entry.costCenter,
      });
      console.log(`  -> Atribuído: ${user.email} -> ${mapping_entry.role}`);
      assigned++;
    } catch (err: any) {
      console.error(`  -> ERRO: ${user.email}: ${err.message}`);
    }
  }

  rl.close();

  // Guardar mapeamentos novos no ficheiro para reuso
  if (newMappings.length > 0) {
    const existing = Array.from(mapping.values());
    const combined = [...existing, ...newMappings];
    fs.writeFileSync(MAPPING_FILE, JSON.stringify(combined, null, 2), 'utf-8');
    console.log(`\nMapeamentos guardados em ${MAPPING_FILE}`);
  }

  console.log(`\nConcluído: ${assigned} de ${users.length} utilizador(es) com papéis atribuídos.`);
}

main().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
