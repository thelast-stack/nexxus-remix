/**
 * PR-01 — Carga geral: pedido até entrega e cobrança
 *
 * Fonte: Mapa Mestre v2.4 §5 — Processo PR-01
 *
 * Domínios envolvidos: CRM · TMS · FLEET · HRMS · WMS · FMS · HSE
 * Dono: Operações / TMS
 *
 * Ciclo: Solicitar → Validar → Autorizar → Executar → Confirmar → Encerrar
 */

import type { ProcessDefinition } from '../engine';

export const PR_01_CARGA_GERAL: ProcessDefinition = {
  code: 'PR-01',
  name: 'Carga geral — pedido até entrega e cobrança',
  domain: 'TMS',
  initialState: 'pedido_registado',
  terminalStates: ['liquidado', 'cancelado'],

  states: [
    'pedido_registado',
    'em_validacao',
    'aprovado',
    'planeado',
    'pronto_carga',
    'em_transito',
    'entregue',
    'em_conferencia',
    'encerrado',
    'facturado',
    'liquidado',
    'cancelado',
  ],

  evidenceTypes: {
    pedido: 'Pedido/contrato do cliente',
    ordem: 'Ordem de transporte',
    checklist: 'Checklist de carga',
    guia: 'Guia/manifesto',
    viagem: 'Registos de viagem (km, tempos, portagens)',
    pod: 'Prova de entrega (POD)',
    ocorrencia: 'Relatório de ocorrência (se aplicável)',
    conferencia: 'Conferência de divergências',
    factura: 'Factura fiscal',
    liquidacao: 'Comprovativo de liquidação',
  },

  transitions: [
    {
      from: 'pedido_registado',
      to: 'em_validacao',
      action: 'iniciar_validacao',
      allowedRoles: ['admin', 'commercial_manager', 'commercial_agent', 'traffic_controller'],
    },
    {
      from: 'em_validacao',
      to: 'aprovado',
      action: 'aprovar',
      allowedRoles: ['admin', 'commercial_director', 'commercial_manager', 'operations_manager'],
      requiredEvidence: ['pedido'],
    },
    {
      from: 'em_validacao',
      to: 'cancelado',
      action: 'rejeitar',
      allowedRoles: ['admin', 'commercial_director', 'commercial_manager', 'operations_manager'],
      reason: 'Crédito/capacidade inválida ou cliente recusado',
    },
    {
      from: 'aprovado',
      to: 'planeado',
      action: 'planear',
      allowedRoles: ['admin', 'operations_manager', 'traffic_controller'],
      requiredEvidence: ['ordem'],
    },
    {
      from: 'planeado',
      to: 'pronto_carga',
      action: 'preparar_carga',
      allowedRoles: ['admin', 'operations_manager', 'warehouse_manager', 'warehouse_operator'],
      requiredEvidence: ['checklist'],
    },
    {
      from: 'pronto_carga',
      to: 'em_transito',
      action: 'despachar',
      allowedRoles: ['admin', 'operations_manager', 'traffic_controller', 'dispatcher'],
      requiredEvidence: ['guia'],
    },
    {
      from: 'em_transito',
      to: 'entregue',
      action: 'registar_entrega',
      allowedRoles: ['admin', 'operations_manager', 'driver'],
      requiredEvidence: ['pod'],
    },
    {
      from: 'em_transito',
      to: 'em_transito', // self-transition: registar ocorrência sem mudar estado
      action: 'registar_ocorrencia',
      allowedRoles: ['admin', 'operations_manager', 'traffic_controller', 'driver'],
      requiredEvidence: ['ocorrencia'],
    },
    {
      from: 'entregue',
      to: 'em_conferencia',
      action: 'iniciar_conferencia',
      allowedRoles: ['admin', 'operations_manager', 'warehouse_manager'],
    },
    {
      from: 'em_conferencia',
      to: 'encerrado',
      action: 'encerrar',
      allowedRoles: ['admin', 'operations_manager'],
      requiredEvidence: ['conferencia'],
    },
    {
      from: 'encerrado',
      to: 'facturado',
      action: 'facturar',
      allowedRoles: ['admin', 'finance_director', 'finance_manager', 'billing_clerk'],
      requiredEvidence: ['factura'],
    },
    {
      from: 'facturado',
      to: 'liquidado',
      action: 'liquidar',
      allowedRoles: ['admin', 'finance_director', 'finance_manager', 'treasury_clerk'],
      requiredEvidence: ['liquidacao'],
    },
    {
      from: 'em_conferencia',
      to: 'encerrado',
      action: 'encerrar_com_divergencias',
      allowedRoles: ['admin', 'operations_manager'],
      requiredEvidence: ['conferencia', 'ocorrencia'],
      reason: 'Encerra com divergências documentadas para nota de crédito posterior',
    },
  ],
};

export default PR_01_CARGA_GERAL;
