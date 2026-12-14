# Scripts NEXXUS ERP — Mapa Mestre v2.4

Scripts de administração para a transformação arquitectural.

## setupCustomClaims.ts

Atribui custom claims Firebase (`role`, `department`, `costCenter`) a todos os utilizadores. **Necessário antes de aplicar `firestore.rules` restritivas e `requireAuth` em todos os endpoints.**

### Modo batch (recomendado)

Cria `scripts/users-roles.json` com o mapeamento:

```json
[
  { "email": "director@nexxus.ao", "role": "director_general", "department": "DIRECCAO", "costCenter": "CC-001" },
  { "email": "comercial@nexxus.ao", "role": "commercial_director", "department": "CRM", "costCenter": "CC-002" },
  { "email": "rh@nexxus.ao", "role": "hr_director", "department": "HRMS", "costCenter": "CC-003" },
  { "email": "motorista1@nexxus.ao", "role": "driver", "department": "TMS", "costCenter": "CC-004" }
]
```

Executa:

```bash
bun run scripts/setupCustomClaims.ts
```

### Modo interactivo

Se não existir `users-roles.json`, o script lista cada utilizador e pede o papel interactivamente.

### Verificar atribuição

```bash
bun run scripts/verifyCustomClaims.ts  # a criar
```

Ou via Firebase Admin SDK:

```typescript
const user = await adminAuth.getUserByEmail('director@nexxus.ao');
console.log(user.customClaims);
// { role: 'director_general', department: 'DIRECCAO', costCenter: 'CC-001' }
```

## Papéis disponíveis

Ver `src/shared/auth/roles.ts` para a lista completa de 35 papéis derivados do organograma do Mapa Mestre v2.4.

## Próximos scripts (a criar)

- `verifyCustomClaims.ts` — lista todos os utilizadores e os seus claims actuais
- `migrateMessagesToFirestore.ts` — migra mensagens antigas de `.data/messages_store.json` para Firestore
- `migrateInvoices.ts` — consolida `invoices` + `agtInvoices` (Fase 1)
- `migrateDriversEmployees.ts` — consolida `drivers` + `employees` em `people` (Fase 1)
