# Arquitectura NEXXUS ERP — Mapa Mestre v2.4

> **Documento de referência:** transforma o nexxus-remix numa arquitectura conforme ao *Mapa Mestre do ERP — Arquitectura Empresarial v2.4*.
>
> **Data:** 2026-12-14  
> **Branch:** `architecture/mapa-mestre-v2.4`  
> **Estratégia:** Strangler-fig incremental — o código existente fica em `src/services/`, `src/components/`, `src/server/`; o novo esqueleto arquitectural vive em `src/domains/`, `src/shared/`, `src/platform/`.

---

## 1. Visão geral

O nexxus-remix actual é um monolito React + Express + Firestore + Postgres/Drizzle que cobre ~14 dos 19 domínios funcionais do Mapa Mestre, mas com **fronteiras fracas**, **segurança aberta** (`firestore.rules: allow read, write: if true`) e **duplicação de fontes de verdade** (`invoices` vs `agtInvoices`, `drivers` vs `employees`).

Esta arquitectura:

1. **Preserva** o código existente — nada é apagado.
2. **Sobrepor** um esqueleto arquitectural que implementa os princípios do Mapa Mestre:
   - 19 domínios funcionais com fronteiras explícitas
   - Camada transversal de serviços (auth/RBAC, audit, workflow, notifications, DMS)
   - Camada de dados unificada (Drizzle/Postgres como fonte oficial, Firestore como cache/sync)
   - Auth Firebase + RBAC por papel em todos os endpoints
   - Audit trail imutável em todas as escritas
   - Workflow engine com máquinas de estado por processo (PR-01 a PR-10)
3. **Migra incrementalmente** o código legado para o novo esqueleto, domínio a domínio, fase a fase.

---

## 2. As 8 camadas arquitecturais do Mapa Mestre → realização técnica

| # | Camada Mapa Mestre | Realização no nexxus-remix | Localização
|---|---|---|---|
| 08 | Infra-estrutura e continuidade | Cloud Run + Cloud SQL + Firebase + backups | `src/platform/` |
| 07 | Dados e informação | Drizzle schema unificado + repositorio documental + audit + DW | `src/platform/db/`, `src/shared/audit/`, `src/shared/documents/` |
| 06 | Integração e interoperabilidade | Contratos de interface tipados + event bus interno | `src/shared/integration/` |
| 05 | Serviços transversais | Auth/RBAC + Audit + Workflow + Notifications + DMS | `src/shared/` |
| 04 | Domínios funcionais | 19 módulos de domínio (CORE, CRM, TMS, ...) | `src/domains/` |
| 03 | Processos e orquestração | Workflow engine + 10 processos ponta-a-ponta | `src/shared/workflow/definitions/` |
| 02 | Canais e experiência | React SPA + PWA + Portal Cliente + App Motorista | `src/components/` (legado, a migrar) |
| 01 | Governação e organização | Estrutura org. + alçadas + segregação codificada em RBAC | `src/shared/auth/roles.ts`, `docs/` |

---

## 3. Nova estrutura de pastas

```
nexxus-remix/
├── docs/                              # NOVO: documentação arquitectural
│   ├── ARCHITECTURE.md                # este ficheiro
│   ├── MIGRATION_PLAN.md              # plano strangler-fig 5 fases
│   └── DOMAIN_INTERFACES.md           # contratos por domínio
│
├── firestore.rules                    # SUBSTITUÍDO: RBAC por request.auth.token.role
│
├── src/
│   ├── domains/                       # NOVO: 19 domínios funcionais (camada 4)
│   │   ├── index.ts                   # registry de todos os domínios
│   │   ├── core/                      # CORE — Core empresarial
│   │   ├── crm/                       # CRM — Comercial e clientes
│   │   ├── tms/                       # TMS — Transportes e operações
│   │   ├── wms/                       # WMS — Armazéns e stocks
│   │   ├── cmms/                      # CMMS — Manutenção e oficina
│   │   ├── fleet/                     # FLEET — Gestão de frota
│   │   ├── fuel/                      # FUEL — Combustível e energia
│   │   ├── procurement/               # PROC — Procurement e fornecedores
│   │   ├── fms/                       # FMS — Financeiro e contabilidade
│   │   ├── hrms/                      # HRMS — Recursos Humanos
│   │   ├── hse/                       # HSE — Segurança, saúde e ambiente
│   │   ├── qms/                       # QMS — Qualidade (NOVO)
│   │   ├── eam/                       # EAM — Gestão de activos (NOVO)
│   │   ├── projects/                  # PROJECTS — Projectos e contratos (NOVO)
│   │   ├── legal/                     # LEGAL — Jurídico e compliance
│   │   ├── ins/                       # INS — Seguros e sinistros (NOVO)
│   │   ├── dms/                       # DMS — Gestão documental
│   │   ├── bi/                        # BI — Business Intelligence
│   │   └── ctrl/                      # CTRL — Centro de controlo
│   │
│   ├── shared/                        # NOVO: camada transversal (camada 5)
│   │   ├── auth/                      # RBAC + middleware
│   │   │   ├── roles.ts               # 35 papéis derivados do organograma
│   │   │   ├── permissions.ts         # matriz CRUD por domínio × papel
│   │   │   └── middleware.ts          # requireAuth + requireRole
│   │   ├── audit/                     # audit trail imutável
│   │   │   ├── schema.ts              # Drizzle: audit_logs table
│   │   │   ├── middleware.ts          # log de todas as escritas
│   │   │   └── service.ts             # query API para auditoria
│   │   ├── workflow/                  # orquestração de processos (camada 3)
│   │   │   ├── engine.ts              # state machine engine
│   │   │   └── definitions/           # PR-01 a PR-10
│   │   ├── integration/               # contratos de interface (camada 6)
│   │   ├── documents/                 # DMS transversal
│   │   ├── notifications/             # notificações transversais
│   │   └── types/                     # tipos partilhados
│   │       └── domain.ts              # interface DomainInterface
│   │
│   ├── platform/                      # NOVO: infra-estrutura (camada 8)
│   │   ├── db/                        # Drizzle unificado
│   │   │   ├── index.ts               # pool + client
│   │   │   └── schema.ts              # schema raiz que re-exporta todos
│   │   ├── firebase/                  # init Firebase (auth + legacy)
│   │   └── config/                    # env, sequências, parâmetros
│   │
│   ├── services/                      # LEGADO — a migrar para src/domains/
│   ├── components/                    # LEGADO — a decompor e migrar
│   ├── server/                        # LEGADO — routers WMS (padrão de referência)
│   ├── middleware/                    # LEGADO — auth.ts (substituído por shared/auth)
│   ├── App.tsx                        # LEGADO — shell React
│   └── main.tsx                       # entrypoint
│
└── server.ts                          # LEGADO — Express bootstrap (a refacturar)
```

### Padrão de referência: vertical WMS

O módulo WMS actual (`src/server/wms*Router.ts` + `src/services/wms/` + `src/db/schema.ts` WMS tables + `requireAuth`) é o **padrão arquitectural de referência**. Cada domínio novo deve segui-lo:

```
domains/<code>/
├── index.ts          # declara DomainInterface + exports
├── schema.ts         # Drizzle tables deste domínio
├── service.ts        # lógica de domínio (sem aceder outros domínios directamente)
├── router.ts         # Express router com requireAuth + requireRole
└── types.ts          # tipos de input/output do domínio
```

---

## 4. Os 19 domínios funcionais — estado e plano

| Código | Domínio | Dono funcional | Estado actual | Plano
|---|---|---|---|---|
| CORE | Core empresarial | Administração / TI | Fraco (LoginScreen, sem RBAC real) | Fase 0: RBAC + estrutura org
| CRM | Comercial e clientes | Direcção Comercial | Forte (ComercialStation, ClientesManager) | Fase 1: migrar serviços
| TMS | Transportes e operações | Direcção de Operações | Forte (OperationalWorkbench, Planeamento) | Fase 1: migrar + workflow PR-01
| WMS | Armazéns e stocks | Gestão de Armazém | Forte (padrão de referência) | Manter, extrair PROC
| CMMS | Manutenção e oficina | Gestão de Manutenção | Forte (ManutencaoStation) | Fase 2: migrar + workflow PR-09
| FLEET | Gestão de frota | Gestão de Frota | Forte (FrotaStation) | Fase 1: migrar
| FUEL | Combustível e energia | Gestão de Combustível | Forte (CombustivelStation) | Fase 2: migrar + reconciliação
| PROC | Procurement e fornecedores | Direcção de Procurement | Parcial (dentro do WMS) | Fase 1: extrair como domínio autónomo
| FMS | Financeiro e contabilidade | Direcção Financeira | Forte mas monolítico (AgtFinance 235KB) | Fase 1: consolidar invoices + decompor
| HRMS | Recursos Humanos | Direcção de RH | Forte mas monolítico (RHStation 168KB) | Fase 1: consolidar drivers+employees
| HSE | Segurança, saúde e ambiente | Direcção HSE | Fraco (OcorrenciasStation 10KB) | Fase 3: expandir
| QMS | Qualidade | Gestão da Qualidade | **Inexistente** | Fase 3: criar do zero
| EAM | Gestão de activos | Património / Financeiro | **Inexistente** | Fase 3: criar do zero
| PROJECTS | Projectos e contratos operacionais | Gestor de Projecto | **Inexistente** | Fase 3: criar do zero
| LEGAL | Jurídico e compliance | Direcção Jurídica | Fraco (CoreGovernancaStation) | Fase 3: expandir
| INS | Seguros e sinistros | Gestão de Seguros | **Inexistente** | Fase 3: criar do zero
| DMS | Gestão documental | Gestão Documental | Fraco (pdfExportService) | Fase 2: construir repositório versionado
| BI | Business Intelligence | Controlo de Gestão | Parcial (DashboardStation, KPIs hardcoded) | Fase 4: DW + KPIs reais
| CTRL | Centro de controlo | Direcção de Operações | Parcial (ShiftActionCenter) | Fase 2: expandir

---

## 5. Princípios aplicados (do Mapa Mestre §12)

### Propriedade e integridade
1. Cada entidade tem um **proprietário funcional** declarado em `domains/<code>/index.ts`.
2. Não duplicar cadastros mestre — `invoices`+`agtInvoices` → unificado; `drivers`+`employees` → `people`.
3. Um domínio **não acede directamente** às tabelas de outro; usa o serviço exportado.
4. Todas as escritas passam pelo **audit middleware** (autor, data, valor anterior/novo).
5. Documentos confirmados são corrigidos por **estorno**, não por apagamento.

### Integração e continuidade
6. Cada domínio publica uma **interface tipada** (`DomainInterface`) em `index.ts`.
7. Eventos têm ID único e idempotência.
8. Falhas de integração vão para uma **dead-letter queue** (Fase 2).
9. Operações críticas usam **transacções** Drizzle.
10. Backups testados via exercícios de restauro (operacional, não código).

### Segurança e privacidade
11. **Todas** as rotas Express usam `requireAuth`.
12. `requireRole` verifica o papel conforme a matriz de permissões.
13. `firestore.rules` valida `request.auth.token.role` em cada colecção.
14. Dados salariais, bancários, clínicos têm acesso restrito a papéis específicos.
15. Retenção e descarte conforme obrigação legal (Lei 22/11 Angola).

### Implementação e evolução
16. Fechar processos e dados antes de desenhar ecrãs.
17. Regras legais (IRT, AGT, INSS) parametrizadas por **vigência**, não hardcoded.
18. Testes automatizados para cálculos fiscais (Fase 0: rede de segurança).
19. Documentação actualizada com cada alteração (este ficheiro).

---

## 6. Stack tecnológica — mantida

O Mapa Mestre é **tecnologia-agnóstico**. A stack actual é compatível:

| Camada | Tecnologia | Mantida? |
|---|---|---|
| Frontend | React 19 + Vite 6 + Tailwind 4 | Sim |
| Backend | Express 4 | Sim |
| BD operacional | Cloud SQL Postgres + Drizzle ORM | Sim (fonte oficial primária) |
| Cache/sync real-time | Firestore | Sim (secundário, para real-time) |
| Auth | Firebase Auth + firebase-admin | Sim |
| IA | @google/genai (Gemini) | Sim (Director AI) |
| PDF | jsPDF + html-to-image | Sim |
| Runtime | Cloud Run + Bun | Sim |

---

## 7. Próximos passos

Ver `docs/MIGRATION_PLAN.md` para o plano detalhado em 5 fases.

Ver `docs/DOMAIN_INTERFACES.md` para os contratos de cada domínio.
