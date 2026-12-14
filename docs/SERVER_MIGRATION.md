# Migração do `server.ts` — Mapa Mestre v2.4 Fase 0

Este documento explica as 3 mudanças que o script `scripts/migrateServer.ts` aplica ao `server.ts`.

## Pré-requisitos

Antes de executar a migração:

1. **Configurar custom claims Firebase** (ver `scripts/setupCustomClaims.ts`):
   ```bash
   bun run scripts/setupCustomClaims.ts
   ```
   Todos os utilizadores precisam de `role` atribuída, senão `requireAuth` + `requirePermission` bloqueia tudo.

2. **Verificar que as novas `firestore.rules` estão deployadas** (ou em staging):
   ```bash
   firebase deploy --only firestore:rules
   ```

3. **Backup do server.ts actual** (o script cria `server.ts.bak` automaticamente).

## Mudanças aplicadas

### 1. Adicionar import

**Antes:**
```typescript
import { wmsRouter } from './src/server/wmsRouter.ts';
```

**Depois:**
```typescript
import { wmsRouter } from './src/server/wmsRouter.ts';
import { mountAuthedRouters } from './src/platform/serverIntegration';
```

### 2. Montar router authed

**Antes:**
```typescript
app.use(express.json({ limit: '10mb' }));
```

**Depois:**
```typescript
app.use(express.json({ limit: '10mb' }));

// =========================================================================
// MAPA MESTRE v2.4 — Authed routers
// Messages migrado de RAM para Firestore com requireAuth + audit.
// =========================================================================
mountAuthedRouters(app);
```

### 3. Remover secção de mensagens em RAM

**Removido** (~100 linhas):
- `const MESSAGES_DATA_DIR = ...`
- `const MESSAGES_STORE_FILE = ...`
- `const serverMessagesMap = new Map(...)`
- `function loadPersistedMessages() { ... }`
- `function flushMessagesToDisk() { ... }`
- `loadPersistedMessages();`
- `app.get('/api/messages', ...)` handler
- `app.post('/api/messages/send', ...)` handler
- `app.post('/api/messages/sync', ...)` handler
- `app.post('/api/messages/read', ...)` handler

**Substituído por:**
```typescript
// =========================================================================
// MENSAGENS — MIGRADO PARA FIRESTORE COM AUTH (Mapa Mestre v2.4 — Fase 0)
// Os handlers /api/messages foram removidos e substituídos pelo router
// em src/shared/messaging/routes.ts, montado acima via mountAuthedRouters(app).
// =========================================================================
```

## Como executar

```bash
bun run scripts/migrateServer.ts
```

## Verificação

Após a migração:

1. **TypeScript compila:**
   ```bash
   bun run lint
   ````

2. **Servidor arranca:**
   ```bash
   bun run dev
   ```
   Deve mostrar `[NEXXUS Director AI Engine] Server listening on http://0.0.0.0:3000`

3. **Endpoint /api/messages exige auth:**
   ```bash
   # Sem token → deve retornar 401
   curl http://localhost:3000/api/messages
   # Expected: {"error":"Unauthorized: Missing token"}
   ```

4. **Com token Firebase → deve retornar mensagens do Firestore:**
   ```bash
   TOKEN="<firebase-id-token>"
   curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/messages
   ```

## Reverter

```bash
cp server.ts.bak server.ts
```

## Endpoints que ainda NÃO têm auth (próximos passos)

Após esta migração, restam 5 endpoints sem auth em server.ts:

| Endpoint | Domínio | Estado |
|---|---|---|
| `GET /api/health` | CORE | Pode ficar sem auth (health check) |
| `POST /api/tts` | CORE | Pendente |
| `POST /api/ai/test-ollama` | CORE | Pode ficar sem auth (diagnóstico) |
| `POST /api/ai/director-reason` | CTRL | Pendente — acede a snapshot financeiro |
| `POST /api/ocr/receipt` | TMS | Pendente — usado pela app motorista |

Para proteger estes endpoints, aplicar `protectEndpoint(domain, action)`:

```typescript
import { protectEndpoint } from './src/platform/serverIntegration';

app.post('/api/tts', ...protectEndpoint('CORE', 'create'), ttsHandler);
app.post('/api/ai/director-reason', ...protectEndpoint('CTRL', 'create'), directorReasonHandler);
app.post('/api/ocr/receipt', ...protectEndpoint('TMS', 'create'), ocrHandler);
```
