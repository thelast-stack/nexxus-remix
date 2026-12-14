/**
 * Script: migrar server.ts para a arquitectura Mapa Mestre v2.4.
 *
 * Aplica 6 mudanças a server.ts:
 *   1. Adiciona import de mountAuthedRouters
 *   2. Monta mountAuthedRouters(app) após express.json()
 *   3. Remove os 4 handlers /api/messages em RAM (substituídos pelo router authed)
 *   4. Protege /api/tts com requireAuth
 *   5. Protege /api/ai/director-reason com requireAuth
 *   6. Protege /api/ocr/receipt com requireAuth
 *
 * Uso:
 *   bun run scripts/migrateServer.ts
 *
 * O script cria um backup server.ts.bak antes de modificar.
 * Idempotente: se já migrado, não faz nada.
 */

import * as fs from 'fs';
import * as path from 'path';

const SERVER_FILE = path.join(process.cwd(), 'server.ts');
const BACKUP_FILE = path.join(process.cwd(), 'server.ts.bak');

const MARKER_IMPORT = `import { wmsRouter } from './src/server/wmsRouter.ts';`;
const MARKER_NEW_IMPORT = `import { mountAuthedRouters } from './src/platform/serverIntegration';\nimport { requireAuth } from './src/shared/auth/middleware';`;

const MARKER_JSON = `app.use(express.json({ limit: '10mb' }));`;
const MARKER_MOUNT = `// =========================================================================
// MAPA MESTRE v2.4 — Authed routers
// Messages migrado de RAM para Firestore com requireAuth + audit.
// Ver: src/shared/messaging/routes.ts, docs/MIGRATION_PLAN.md (Fase 0)
// =========================================================================
mountAuthedRouters(app);`;

const MESSAGES_SECTION_START = `// =========================================================================
// API DE SINCRONIZAÇÃO DE MENSAGENS EM TEMPO REAL (PERSISTÊNCIA DURÁVEL EM DISCO — A.3)`;
const MESSAGES_SECTION_END = `// Testar conectividade com Ollama`;

const MIGRATION_COMMENT = `// =========================================================================
// MENSAGENS — MIGRADO PARA FIRESTORE COM AUTH (Mapa Mestre v2.4 — Fase 0)
// Os handlers /api/messages foram removidos e substituídos pelo router
// em src/shared/messaging/routes.ts, montado acima via mountAuthedRouters(app).
// Antes: serverMessagesMap (RAM) + .data/messages_store.json (disco) + 4 handlers sem auth.
// Agora: Firestore + requireAuth + auditMiddleware. Ver docs/MIGRATION_PLAN.md.
// =========================================================================
`;

// Endpoints a proteger com requireAuth
const ENDPOINTS_TO_PROTECT = [
  {
    marker: `app.post('/api/tts', async (req, res) => {`,
    replacement: `app.post('/api/tts', requireAuth, async (req, res) => {`,
    name: '/api/tts',
  },
  {
    marker: `app.post('/api/ai/director-reason', async (req, res) => {`,
    replacement: `app.post('/api/ai/director-reason', requireAuth, async (req, res) => {`,
    name: '/api/ai/director-reason',
  },
  {
    marker: `app.post('/api/ocr/receipt', async (req, res) => {`,
    replacement: `app.post('/api/ocr/receipt', requireAuth, async (req, res) => {`,
    name: '/api/ocr/receipt',
  },
];

function main() {
  if (!fs.existsSync(SERVER_FILE)) {
    console.error(`Erro: ${SERVER_FILE} não encontrado.`);
    process.exit(1);
  }

  let content = fs.readFileSync(SERVER_FILE, 'utf-8');

  // Verificar idempotência
  if (content.includes('mountAuthedRouters')) {
    console.log('server.ts já contém mountAuthedRouters — já migrado.');
    
    // Verificar se os endpoints já estão protegidos
    let stillUnprotected = 0;
    for (const ep of ENDPOINTS_TO_PROTECT) {
      if (content.includes(ep.marker) && !content.includes(ep.replacement)) {
        stillUnprotected++;
      }
    }
    
    if (stillUnprotected === 0) {
      console.log('Todos os endpoints já protegidos. Nada a fazer.');
      return;
    }
    
    console.log(`${stillUnprotected} endpoint(s) ainda sem auth — a proteger...`);
  } else {
    // Backup apenas na primeira execução
    fs.writeFileSync(BACKUP_FILE, content, 'utf-8');
    console.log(`Backup criado: ${BACKUP_FILE}`);

    // 1. Adicionar imports
    if (!content.includes(MARKER_IMPORT)) {
      console.error(`Erro: marker "${MARKER_IMPORT}" não encontrado em server.ts.`);
      process.exit(1);
    }
    content = content.replace(
      MARKER_IMPORT,
      `${MARKER_IMPORT}\n${MARKER_NEW_IMPORT}`
    );
    console.log('✓ Imports mountAuthedRouters + requireAuth adicionados');

    // 2. Montar router após express.json
    if (!content.includes(MARKER_JSON)) {
      console.error(`Erro: marker "${MARKER_JSON}" não encontrado.`);
      process.exit(1);
    }
    content = content.replace(
      MARKER_JSON,
      `${MARKER_JSON}\n\n${MARKER_MOUNT}`
    );
    console.log('✓ mountAuthedRouters(app) montado após express.json');

    // 3. Remover secção de mensagens em RAM
    const startIdx = content.indexOf(MESSAGES_SECTION_START);
    if (startIdx === -1) {
      console.error(`Erro: início da secção de mensagens não encontrado.`);
      process.exit(1);
    }

    const endIdx = content.indexOf(MESSAGES_SECTION_END, startIdx);
    if (endIdx === -1) {
      console.error(`Erro: fim da secção de mensagens não encontrado.`);
      process.exit(1);
    }

    const before = content.substring(0, startIdx);
    const after = content.substring(endIdx);
    content = before + MIGRATION_COMMENT + '\n' + after;
    console.log('✓ Secção de mensagens RAM removida (4 handlers + serverMessagesMap)');
  }

  // 4-6. Proteger endpoints restantes
  let protectedCount = 0;
  for (const ep of ENDPOINTS_TO_PROTECT) {
    if (content.includes(ep.marker) && !content.includes(ep.replacement)) {
      content = content.replace(ep.marker, ep.replacement);
      console.log(`✓ ${ep.name} protegido com requireAuth`);
      protectedCount++;
    }
  }

  if (protectedCount === 0) {
    console.log('Nenhum endpoint adicional para proteger.');
  }

  // Escrever ficheiro modificado
  fs.writeFileSync(SERVER_FILE, content, 'utf-8');
  console.log(`\n✅ Migração concluída: ${SERVER_FILE}`);
  console.log(`   Backup em: ${BACKUP_FILE}`);
  console.log(`\nPara reverter: cp ${BACKUP_FILE} ${SERVER_FILE}`);
}

main();
