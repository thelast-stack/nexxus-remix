import type { ProcessDefinition } from '../engine';
export const PR_03_COMBUSTIVEIS: ProcessDefinition = {
  code: 'PR-03', name: 'Combustíveis e cisternas — preparação, transporte e descarga', domain: 'TMS',
  initialState: 'planeada', terminalStates: ['encerrada','cancelada'],
  states: ['planeada','em_verificacao','autorizada','a_carregar','carregada','em_transito','a_descarregar','reconciliar','em_investigacao','encerrada','cancelada'],
  evidenceTypes: { ordem: 'Ordem de transporte', ficha_produto: 'Ficha de produto/classificação', checklist: 'Checklist pré-carga', certificados: 'Certificados da cisterna', pesagem: 'Pesagens/medições', guia: 'Guia', selos: 'Selos', descarga: 'Registo de descarga', reconciliacao: 'Reconciliação de quantidades', incidente: 'Relatório de incidente' },
  transitions: [
    { from: 'planeada', to: 'em_verificacao', action: 'iniciar_verificacao', allowedRoles: ['admin','operations_manager','hse_director'] },
    { from: 'em_verificacao', to: 'autorizada', action: 'autorizar', allowedRoles: ['admin','operations_director','hse_director'], requiredEvidence: ['ficha_produto','certificados'] },
    { from: 'autorizada', to: 'a_carregar', action: 'iniciar_carga', allowedRoles: ['admin','operations_manager','driver'], requiredEvidence: ['checklist'] },
    { from: 'a_carregar', to: 'carregada', action: 'concluir_carga', allowedRoles: ['admin','operations_manager','driver'], requiredEvidence: ['pesagem','selos'] },
    { from: 'carregada', to: 'em_transito', action: 'despachar', allowedRoles: ['admin','operations_manager','dispatcher'] },
    { from: 'em_transito', to: 'a_descarregar', action: 'chegar_destino', allowedRoles: ['admin','operations_manager','driver'] },
    { from: 'a_descarregar', to: 'reconciliar', action: 'concluir_descarga', allowedRoles: ['admin','operations_manager','driver'], requiredEvidence: ['descarga'] },
    { from: 'reconciliar', to: 'encerrada', action: 'encerrar', allowedRoles: ['admin','operations_manager','finance_manager'], requiredEvidence: ['reconciliacao'] },
    { from: 'reconciliar', to: 'em_investigacao', action: 'investigar_desvio', allowedRoles: ['admin','operations_director','hse_director'], requiredEvidence: ['incidente'] },
    { from: 'em_investigacao', to: 'encerrada', action: 'encerrar_com_investigacao', allowedRoles: ['admin','operations_director','hse_director'] },
  ],
};
