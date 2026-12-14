/**
 * Registry de todos os processos ponta-a-ponta.
 *
 * Fonte: Mapa Mestre §5 — PR-01 a PR-10.
 *
 * Cada processo é registado aqui para lookup por código.
 * Os restantes (PR-02 a PR-10) serão adicionados na Fase 2.
 */

import type { ProcessDefinition } from '../engine';
import { PR_01_CARGA_GERAL } from './pr-01-carga-geral';

// Placeholders para os restantes processos (a implementar na Fase 2)
// import { PR_02_CONTENTORES } from './pr-02-contentores';
// import { PR_03_COMBUSTIVEIS } from './pr-03-combustiveis';
// import { PR_04_ARMAZENAGEM } from './pr-04-armazenagem';
// import { PR_05_DISTRIBUICAO } from './pr-05-distribuicao';
// import { PR_06_INTERNACIONAL } from './pr-06-internacional';
// import { PR_07_OPORTUNIDADE_CONTRATO } from './pr-07-oportunidade-contrato';
// import { PR_08_REQUISICAO_PAGAMENTO } from './pr-08-requisicao-pagamento';
// import { PR_09_AVARIA_REPOSICAO } from './pr-09-avaria-reposicao';
// import { PR_10_INCIDENTE_CORRECTIVA } from './pr-10-incidente-correctiva';

export const PROCESS_REGISTRY: Record<string, ProcessDefinition> = {
  'PR-01': PR_01_CARGA_GERAL,
  // 'PR-02': PR_02_CONTENTORES,
  // 'PR-03': PR_03_COMBUSTIVEIS,
  // 'PR-04': PR_04_ARMAZENAGEM,
  // 'PR-05': PR_05_DISTRIBUICAO,
  // 'PR-06': PR_06_INTERNACIONAL,
  // 'PR-07': PR_07_OPORTUNIDADE_CONTRATO,
  // 'PR-08': PR_08_REQUISICAO_PAGAMENTO,
  // 'PR-09': PR_09_AVARIA_REPOSICAO,
  // 'PR-10': PR_10_INCIDENTE_CORRECTIVA,
};

export function getProcessDefinition(code: string): ProcessDefinition | undefined {
  return PROCESS_REGISTRY[code];
}

export function listProcesses(): ProcessDefinition[] {
  return Object.values(PROCESS_REGISTRY);
}
