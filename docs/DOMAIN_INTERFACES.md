# Contratos de Interface por Domínio

> **Fonte:** Mapa Mestre v2.4 §4 (Arquitectura funcional) e §6 (Propriedade dos dados).
>
> Cada domínio publica uma `DomainInterface` (tipo TypeScript em `src/shared/types/domain.ts`) que declara: o que **possui**, o que **consome**, o que **emite** e a sua **fronteira funcional**.
>
> Outros domínios **não acedem directamente** às tabelas internas de um domínio; consomem via serviço exportado.

---

## CORE — Core empresarial

- **Dono funcional:** Administração / TI
- **Possui:** organização, utilizadores, funções, perfis, centros de custo, parâmetros, registos de auditoria técnica
- **Consome:** (nenhum — é a raiz)
- **Emite:** identidades, permissões, hierarquias, parâmetros globais
- **Fronteira:** não executa processos comerciais, operacionais, contabilísticos ou RH

## CRM — Comercial e clientes

- **Dono funcional:** Direcção Comercial
- **Possui:** leads, oportunidades, clientes, contactos, propostas, tarifas, contratos, adendas, reclamações
- **Consome:** custos indicativos (TMS/Fleet), capacidade, crédito (FMS), validação jurídica (LEGAL)
- **Emite:** ordens/pedidos confirmados (TMS), condições de facturação (FMS), previsões (Operações/CTRL)
- **Fronteira:** não planeia nem despacha viagens, não emite lançamentos contabilísticos

## TMS — Transportes e operações

- **Dono funcional:** Direcção de Operações
- **Possui:** pedidos, ordens de transporte, viagens, rotas, escalas, cargas, manifestos, POD, ocorrências
- **Consome:** contrato/pedido (CRM), disponibilidade frota (FLEET), aptidão RH (HRMS), estado técnico (CMMS), reservas/janelas (WMS)
- **Emite:** execução + evidências (FMS/CRM), km/utilização (FLEET/CMMS), ocorrências (HSE/LEGAL)
- **Fronteira:** não mantém cadastro mestre de viaturas, motoristas, stock ou contabilidade

## WMS — Armazéns e stocks

- **Dono funcional:** Gestão de Armazém
- **Possui:** artigos, unidades, embalagens, armazéns, zonas, posições, lotes, séries, reservas, recepções, movimentos, inventários
- **Consome:** ordens de compra (PROC), previsões expedição (TMS), requisições peças (CMMS)
- **Emite:** confirmações recepção, disponibilidade, reservas, consumos, expedições, diferenças
- **Fronteira:** não escolhe fornecedores, não aprova compras, não autoriza ajustes sem alçada

## CMMS — Manutenção e oficina

- **Dono funcional:** Gestão de Manutenção
- **Possui:** planos preventivos, ordens de trabalho, avarias, diagnósticos, checklists, intervenções, garantias
- **Consome:** avarias/utilização (FLEET/TMS), peças (WMS), serviços (PROC)
- **Emite:** condição técnica (FLEET/TMS), reservas/consumos (WMS), custos (FMS), riscos (HSE)
- **Fronteira:** não gere planeamento comercial de viagens, não efectua pagamentos

## FLEET — Gestão de frota

- **Dono funcional:** Gestão de Frota
- **Possui:** activos móveis, viaturas, reboques, cisternas, documentos, afectações, estado, histórico utilização
- **Consome:** aquisição (PROC), condição técnica (CMMS), utilização (TMS), apólices (INS)
- **Emite:** disponibilidade + restrições (TMS), activos técnicos (CMMS), utilização/custos (FMS/BI)
- **Fronteira:** não declara viatura tecnicamente apta sem CMMS; não cria viagens

## FUEL — Combustível e energia

- **Dono funcional:** Gestão de Combustível / Frota
- **Possui:** produtos, tanques, medições, recepções, abastecimentos, cartões/vales, consumos, reconciliações
- **Consume:** necessidades (TMS/FLEET), recepções (PROC/WMS), leituras equipamentos
- **Emite:** consumos (TMS/FLEET), movimentos (WMS/FMS), desvios/incidentes (HSE/CTRL)
- **Fronteira:** não substitui WMS no stock geral nem FMS na contabilização

## PROC — Procurement e fornecedores

- **Dono funcional:** Direcção de Procurement
- **Possui:** fornecedores, requisições, cotações, mapas comparativos, adjudicações, contratos fornecimento, ordens de compra
- **Consome:** requisições aprovadas, stock (WMS), orçamento (FMS)
- **Emite:** ordens/compromissos (fornecedor + FMS), previsões (WMS/requisitante), contratos (LEGAL)
- **Fronteira:** não confirma recepção física (WMS), não aprova sozinho a própria compra, não paga

## FMS — Financeiro e contabilidade

- **Dono funcional:** Direcção Financeira
- **Possui:** documentos contabilísticos, facturas, contas, movimentos bancários, orçamento, compromissos, activos financeiros, impostos
- **Consome:** evidências serviço (TMS), compras/recepções (WMS/PROC), folha (HRMS), consumos (CMMS/FUEL), contratos (CRM)
- **Emite:** estado de crédito (CRM), cabimentos (departamentos), pagamentos (fornecedores), custos/relatórios (Direcção/BI)
- **Fronteira:** não cria prova operacional, não confirma recepção física, não acumula solicitação+aprovação+pagamento

## HRMS — Recursos Humanos

- **Dono funcional:** Direcção de RH
- **Possui:** trabalhadores, contratos, funções, competências, formação, assiduidade, férias, remunerações
- **Consome:** necessidades de efectivos (departamentos), assiduidade validada
- **Emite:** motoristas habilitados/disponíveis (TMS), competências/formação (HSE), folha (FMS), custos (BI)
- **Fronteira:** não decide aptidão médica/técnica; dados pessoais e remuneratórios restritos

## HSE — Segurança, saúde e ambiente

- **Dono funcional:** Direcção HSE
- **Possui:** avaliações de risco, incidentes, inspecções, acções correctivas, formações, resíduos, planos de emergência
- **Consome:** planos/operacões (TMS), activos/avarias (FLEET/CMMS), dados pessoas (RH — acesso restrito)
- **Emite:** autorizações/restrições operacionais, alertas, investigações
- **Fronteira:** não substitui chefia operacional nem RH; informação clínica segregada

## QMS — Qualidade (NOVO)

- **Dono funcional:** Gestão da Qualidade
- **Possui:** políticas, procedimentos, auditorias, não conformidades, reclamações, acções correctivas, avaliações
- **Consome:** indicadores, reclamações, ocorrências (CRM/TMS/WMS/CMMS/HSE)
- **Emite:** planos de melhoria, constatações, requisitos documentais
- **Fronteira:** não executa processos auditados em nome dos departamentos

## EAM — Gestão de activos (NOVO)

- **Dono funcional:** Património / Financeiro
- **Possui:** activos patrimoniais, classes, localizações, responsáveis, movimentos, depreciações, inventários
- **Consome:** aquisições (PROC), cadastro técnico (CMMS/FLEET), valores (FMS)
- **Emite:** inventário + movimentos patrimoniais (FMS/gestores/BI)
- **Fronteira:** não substitui FLEET no detalhe de viaturas nem CMMS no histórico técnico

## PROJECTS — Projectos e contratos operacionais (NOVO)

- **Dono funcional:** Gestor de Projecto
- **Possui:** projectos, fases, tarefas, marcos, recursos, riscos, alterações, medições, entregáveis
- **Consome:** contrato/âmbito (CRM/LEGAL), recursos (Operações), custos (FMS), compras (PROC)
- **Emite:** progresso, medições, custos, alterações, aceitação (CRM/FMS/CTRL)
- **Fronteira:** não substitui TMS para despacho, WMS para stock, FMS para contabilidade

## LEGAL — Jurídico e compliance

- **Dono funcional:** Direcção Jurídica / Compliance
- **Possui:** contratos, adendas, pareceres, licenças, procurações, processos, obrigações, notificações
- **Consome:** minutas/pedidos (CRM/PROC/RH/Operações), processos/incidentes
- **Emite:** pareceres, cláusulas, alertas de obrigações, orientações
- **Fronteira:** não assume execução diária dos controlos operacionais

## INS — Seguros e sinistros (NOVO)

- **Dono funcional:** Gestão de Seguros / Financeiro
- **Possui:** apólices, coberturas, bens segurados, prémios, participações, peritagens, indemnizações
- **Consome:** activos (FLEET/EAM), ocorrências (TMS/HSE), pagamentos (FMS)
- **Emite:** cobertura + restrições (áreas operacionais), processos sinistro (FMS/LEGAL)
- **Fronteira:** não decide causa operacional do incidente; cobertura depende da apólice

## DMS — Gestão documental

- **Dono funcional:** Gestão Documental / donos dos processos
- **Possui:** documentos, tipos, versões, metadados, classificações, retenção, assinaturas, histórico de acesso
- **Consome:** documentos gerados por todos os domínios
- **Emite:** versões controladas, evidências (utilizadores autorizados)
- **Fronteira:** não é proprietário do conteúdo funcional — o dono do processo responde pela exactidão

## BI — Business Intelligence

- **Dono funcional:** Controlo de Gestão / Direcção
- **Possui:** modelos analíticos, métricas, dimensões, snapshots, relatórios, painéis, previsões
- **Consome:** dados validados dos domínios (via integração)
- **Emite:** indicadores + análises (Administração/direcções/gestores)
- **Fronteira:** não corrige fonte operacional; cada KPI tem fórmula, dono, fonte, periodicidade, meta

## CTRL — Centro de controlo

- **Dono funcional:** Direcção de Operações / Centro de Controlo
- **Possui:** eventos, alertas, excepções, escalamentos, tempos de resposta, estado operacional consolidado
- **Consome:** eventos (TMS/FLEET/CMMS/WMS/FUEL/HSE/FMS)
- **Emite:** alertas, escalamentos (responsáveis), visão executiva consolidada
- **Fronteira:** não cria nem altera fonte oficial; coordena e acompanha
