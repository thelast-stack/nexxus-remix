# Plano de Migração — Strangler-Fig em 5 Fases

> **Objectivo:** transformar o nexxus-remix numa arquitectura conforme o Mapa Mestre v2.4, **sem perder funcionalidade** e **entregando valor incrementalmente**.
>
> **Estratégia:** o código existente fica em `src/services/`, `src/components/`, `src/server/`; o novo esqueleto vive em `src/domains/`, `src/shared/`, `src/platform/`. Cada fase migra um conjunto de domínios do legado para o novo, com pontes temporárias quando necessário.

---

## Fase 0 — Fundação (1–2 meses)

### Objectivo
Estabelecer a base arquitectural: RBAC, audit, contratos, testes de segurança fiscal.

### Tarefas
- [x] Criar branch `architecture/mapa-mestre-v2.4`
- [x] Empurrar `docs/ARCHITECTURE.md`, `docs/MIGRATION_PLAN.md`, `docs/DOMAIN_INTERFACES.md`
- [x] Empurrar `src/shared/auth/` (roles, permissions, middleware)
- [x] Empurrar `src/shared/audit/` (schema, middleware, service)
- [x] Empurrar `src/shared/workflow/engine.ts` + definição PR-01
- [x] Empurrar `src/shared/types/domain.ts` (DomainInterface)
- [x] Empurrar `src/domains/index.ts` + 19 scaffolds `src/domains/<code>/index.ts`
- [x] Empurrar `firestore.rules` com RBAC
- [ ] Aplicar `requireAuth` em **todos** os endpoints Express (não só WMS)
- [ ] Adicionar testes unitários para: IRT marginal, INSS 3%/8%, retenção AGT 6,5%, FIFO WMS
- [ ] Configurar custom claims Firebase (`role`, `department`, `cost_center`) via `adminAuth.setCustomUserClaims`
- [ ] Migrar `serverMessagesMap` (RAM) para Firestore `messages` collection

### Critérios de saída
- `bun run lint` passa sem erros
- Todos os endpoints Express retornam 401 sem token válido
- Audit log regista todas as escritas em `audit_logs`
- Testes fiscais têm >90% cobertura nos cálculos

---

## Fase 1 — Consolidar fontes duplicadas (2–3 meses)

### Objectivo
Eliminar duplicação de fontes de verdade identificada no `analise_1.md` (A.1, A.2, A.3, A.4, B.2).

### Tarefas
- [ ] **A.1 — Unificar facturação:** migrar `billingService.ts` (colecção `invoices`) e `agtBillingService.ts` (colecção `agtInvoices`) para `domains/fms/` com subclasses `Proforma | InvoiceAGT | CreditNote`. Bridge temporário de sync durante 1 sprint.
- [ ] **A.2 — Unificar pessoas:** criar entidade `people` (Drizzle) com `role: 'driver' | 'employee' | 'both'`. Migrar `driverService.ts` + `employeeService.ts` para `domains/hrms/`. Ler IBAN real do cadastro em vez de gerar sintético.
- [ ] **A.3 — Mover chat de RAM para Firestore** (substituir `serverMessagesMap`). Substituir polling 3s por `onSnapshot`.
- [ ] **A.4 — Ligar fundo de maneio ↔ despesas de circulação:** quando `cashAdvanceService` regista uma despesa, emitir evento para `circulationExpenseService` criar lançamento correspondente.
- [ ] **B.2 — Corrigir constantes EUR → AOA:** `fuelPricePerLiter = 1.55` → ler de `platform/config/fuelPrices.ts` parametrizado por data; `0.55/km` → tabela `operational_costs` por viatura.
- [ ] Migrar `clientService.ts` + `clientAccountService.ts` para `domains/crm/`.
- [ ] Migrar `fleetService.ts` para `domains/fleet/`.
- [ ] Extrair procurement do WMS para `domains/procurement/` autónomo.

### Critérios de saída
- `invoices` e `agtInvoices` são uma só colecção/tabela com campo `type`
- `drivers` e `employees` são uma só tabela `people`
- Chat sobrevive a reinício do servidor
- Despesas de fundo de maneio aparecem automaticamente no livro de despesas de circulação
- Dashboard principal lê da fonte unificada

---

## Fase 2 — Camada transversal + processos (3–4 meses)

### Objectivo
Construir os serviços transversais (camada 5) e formalizar os 10 processos ponta-a-ponta.

### Tarefas
- [ ] **Workflow engine:** completar `src/shared/workflow/engine.ts` com persistência Drizzle.
- [ ] **10 processos:** definir PR-01 a PR-10 em `src/shared/workflow/definitions/` (PR-01 já scaffolded):
  - PR-01 Carga geral — pedido até entrega e cobrança ✅ scaffold
  - PR-02 Contentores — reserva até devolução
  - PR-03 Combustíveis e cisternas — preparação, transporte e descarga
  - PR-04 Armazenagem — recepção até expedição
  - PR-05 Distribuição e logística — plano de entregas
  - PR-06 Transporte internacional — instrução até prova de entrega
  - PR-07 Oportunidade até contrato
  - PR-08 Requisição até pagamento
  - PR-09 Avaria até activo disponível
  - PR-10 Incidente até acção correctiva
- [ ] **DMS:** construir `src/shared/documents/` — repositório versionado com metadados, retenção, assinaturas.
- [ ] **Notificações:** construir `src/shared/notifications/` — canal unificado (in-app, email, push).
- [ ] **Event bus interno:** `src/shared/integration/events.ts` — pub/sub entre domínios.
- [ ] **DRE Global:** consolidar todas as fontes (receitas AGT, combustível, oficina, fornecedores, subcontratados, folha, ALD) num motor único em `domains/bi/dre.ts`.
- [ ] **Liquidação Real:** `domains/bi/realLiquidation.ts` — caixa recebido vs pago vs pendente.
- [ ] Expandir `domains/hse/` (incorporar `OcorrenciasStation` + inspecções + planos de emergência).
- [ ] Expandir `domains/ctrl/` (centro de controlo transversal).

### Critérios de saída
- Cada processo PR-01 a PR-10 tem máquina de estados funcional
- DMS suporta versionamento e retenção
- Notificações chegam via canal único
- DRE Global fecha mensalmente com reconciliação

---

## Fase 3 — Novos domínios (5–8 meses)

### Objectivo
Construir os 4 domínios em falta: QMS, EAM, PROJECTS, INS.

### Tarefas — QMS (Qualidade)
- [ ] `domains/qms/schema.ts` — `policies`, `procedures`, `audit_programs`, `non_conformities`, `corrective_actions`
- [ ] `domains/qms/service.ts` — CRUD + workflow de não conformidade
- [ ] `domains/qms/router.ts` — endpoints com `requireRole(['quality_manager', 'hse_director'])`
- [ ] UI: `QmsStation.tsx` (políticas, auditorias, NCs, acções)

### Tarefas — EAM (Activos)
- [ ] `domains/eam/schema.ts` — `assets`, `asset_classes`, `locations`, `depreciations`, `inventory_counts`
- [ ] `domains/eam/service.ts` — cadastro patrimonial + ciclo de vida
- [ ] Reconciliar com `fleet` (viaturas) e `cmms` (activo técnico)
- [ ] UI: `EamStation.tsx`

### Tarefas — PROJECTS (Projectos e contratos)
- [ ] `domains/projects/schema.ts` — `projects`, `phases`, `tasks`, `milestones`, `measurements`, `deliverables`
- [ ] `domains/projects/service.ts` — planeamento, execução, custos, medições
- [ ] UI: `ProjectsStation.tsx`

### Tarefas — INS (Seguros)
- [ ] `domains/ins/schema.ts` — `policies`, `coverages`, `claims`, `assessments`, `indemnities`
- [ ] `domains/ins/service.ts` — apólices + sinistros
- [ ] UI: `InsStation.tsx`

### Tarefas — expandir LEGAL
- [ ] `domains/legal/schema.ts` — `contracts`, `licenses`, `powers_of_attorney`, `litigations`
- [ ] `domains/legal/service.ts` — contratos + obrigações + calendário

### Critérios de saída
- 4 novos domínios operacionais com UI
- Cada um segue o padrão WMS (schema + service + router + requireAuth)
- Matriz de permissões cobre os novos domínios

---

## Fase 4 — BI/Data Warehouse + decomposição UI (3–5 meses)

### Objectivo
Separar analytics da fonte operacional e decompor componentes monolíticos.

### Tarefas
- [ ] **Data Warehouse:** construir `src/platform/dw/` — schema estrela com ETL nocturno das fontes operacionais.
- [ ] **KPIs reais:** substituir hardcoded (`-31.278.267 Kz`, `384.425 Kz/mês`, `+7.895.667 Kz/mês`) por leituras do DW.
- [ ] **Rentabilidade por viatura:** DRE da Frota em `domains/bi/fleetProfitability.ts` com exportação A4/PDF.
- [ ] **Decompor componentes > 100 KB:**
  - `AgtFinanceStation.tsx` (235 KB) → 6 sub-componentes por secção
  - `RHStation.tsx` (168 KB) → 5 sub-componentes
  - `DirectorAiStation.tsx` (119 KB) → 4 sub-componentes
  - `ArmazemStation.tsx` (104 KB) → 5 sub-componentes
  - `ManutencaoStation.tsx` (95 KB) → 4 sub-componentes
- [ ] **GPS real:** substituir `gpsService.ts` simulado por ingestão de rastreadores reais (API Wialon/GPSWOX).
- [ ] **SAFT-AO:** exportação SAF-T Angola avançada.

### Critérios de saída
- DW actualizado nocturnamente
- Dashboard lê 100% do DW
- Nenhum componente React > 50 KB
- GPS real integrado

---

## Matriz de risco

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Acumular mais debt durante transição | Alta | Alto | Congelar novas features até Fase 0 pronta; PRs só com testes |
| Migrar dados fiscais com erro | Média | Crítico | Backup completo + teste em cópia + reconciliação pós-migração |
| Usuários revoltados com mudanças UI | Baixa | Médio | Manter UI actual durante refactoring interno |
| Perder ritmo a meio | Média | Alto | Entregar uma fase de cada vez; demo mensal mensurável |
| Mapa Mestre interpretado como lei rígida | Média | Médio | É referência conceptual v2.4 — adaptar à realidade |
| firestore.rules quebram app legado | Alta | Alto | Aplicar em ambiente de teste primeiro; rollout gradual por colecção |

---

## Estimativa total

- **1 developer:** 14 a 22 meses
- **Equipa de 2–3:** 7 a 11 meses

Cronograma visual detalhado será adicionado em `docs/TIMELINE.md` (a criar).
