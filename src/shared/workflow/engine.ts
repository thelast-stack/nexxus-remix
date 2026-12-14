/**
 * Workflow engine — máquinas de estado para processos ponta-a-ponta.
 *
 * Fonte: Mapa Mestre §5 (Arquitectura de processos).
 *
 * Cada processo (PR-01 a PR-10) é uma definição tipada com:
 * - estados válidos
 * - transições permitidas (from → to)
 * - acções que disparam transições
 * - papéis que podem executar cada acção
 * - evidências/documentos obrigatórios por transição
 *
 * A persistência (instâncias de processo em curso) vive em Drizzle (a criar em Fase 2).
 * Este engine é a camada de validação/execução.
 */

import type { Role } from '../auth/roles';
import type { DomainCode } from '../auth/permissions';

export type ProcessState = string; // ex.: 'planeado', 'em_transito', 'entregue'
export type ProcessAction = string; // ex.: 'despachar', 'entregar', 'fechar'

export interface StateTransition {
  from: ProcessState;
  to: ProcessState;
  action: ProcessAction;
  allowedRoles: Role[];
  requiredEvidence?: string[]; // documentos que devem estar presentes
  validation?: (instance: ProcessInstance) => boolean | Promise<boolean>;
}

export interface ProcessDefinition {
  code: string; // PR-01, PR-02, ...
  name: string;
  domain: DomainCode; // domínio principal que executa
  initialState: ProcessState;
  terminalStates: ProcessState[];
  transitions: StateTransition[];
  states: ProcessState[]; // todos os estados possíveis
  evidenceTypes: Record<string, string>; // type → descrição
}

export interface ProcessInstance {
  id: string;
  processCode: string; // PR-01
  entityType: string; // 'order', 'trip', 'work_order', ...
  entityId: string;
  currentState: ProcessState;
  data: Record<string, unknown>;
  history: Array<{
    from: ProcessState;
    to: ProcessState;
    action: ProcessAction;
    userId: string;
    userRole: Role;
    timestamp: Date;
    evidence?: string[]; // IDs de documentos
    reason?: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Validar se uma transição é permitida.
 */
export function canTransition(
  def: ProcessDefinition,
  from: ProcessState,
  action: ProcessAction
): StateTransition | undefined {
  return def.transitions.find(
    (t) => t.from === from && t.action === action
  );
}

/**
 * Validar se um papel pode executar uma acção.
 */
export function canExecuteAction(
  def: ProcessDefinition,
  currentState: ProcessState,
  action: ProcessAction,
  role: Role
): boolean {
  const transition = canTransition(def, currentState, action);
  if (!transition) return false;
  if (role === 'admin') return true;
  return transition.allowedRoles.includes(role);
}

/**
 * Executar uma transição (devolve novo estado ou erro).
 */
export async function executeTransition(
  def: ProcessDefinition,
  instance: ProcessInstance,
  action: ProcessAction,
  user: { uid: string; role: Role },
  evidence?: string[],
  reason?: string
): Promise<{ success: true; instance: ProcessInstance } | { success: false; error: string }> {
  const transition = canTransition(def, instance.currentState, action);
  if (!transition) {
    return {
      success: false,
      error: `Transição inválida: acção '${action}' não permitida no estado '${instance.currentState}'`,
    };
  }

  if (!canExecuteAction(def, instance.currentState, action, user.role)) {
    return {
      success: false,
      error: `Papel '${user.role}' não pode executar acção '${action}'`,
    };
  }

  // Validar evidências obrigatórias
  if (transition.requiredEvidence && transition.requiredEvidence.length > 0) {
    const missing = transition.requiredEvidence.filter(
      (type) => !evidence?.some((e) => e.startsWith(type + ':'))
    );
    if (missing.length > 0) {
      return {
        success: false,
        error: `Evidências em falta: ${missing.join(', ')}`,
      };
    }
  }

  // Validar função customizada
  if (transition.validation) {
    const ok = await transition.validation(instance);
    if (!ok) {
      return {
        success: false,
        error: `Validação de negócio falhou para a acção '${action}'`,
      };
    }
  }

  const newHistory = [
    ...instance.history,
    {
      from: instance.currentState,
      to: transition.to,
      action,
      userId: user.uid,
      userRole: user.role,
      timestamp: new Date(),
      evidence,
      reason,
    },
  ];

  return {
    success: true,
    instance: {
      ...instance,
      currentState: transition.to,
      history: newHistory,
      updatedAt: new Date(),
    },
  };
}

/**
 * Verificar se uma instância está num estado terminal.
 */
export function isTerminal(def: ProcessDefinition, state: ProcessState): boolean {
  return def.terminalStates.includes(state);
}

/**
 * Listar acções disponíveis para uma instância dado o papel do utilizador.
 */
export function availableActions(
  def: ProcessDefinition,
  currentState: ProcessState,
  role: Role
): Array<{ action: ProcessAction; to: ProcessState; requiresEvidence?: string[] }> {
  return def.transitions
    .filter((t) => t.from === currentState)
    .filter((t) => role === 'admin' || t.allowedRoles.includes(role))
    .map((t) => ({
      action: t.action,
      to: t.to,
      requiresEvidence: t.requiredEvidence,
    }));
}
