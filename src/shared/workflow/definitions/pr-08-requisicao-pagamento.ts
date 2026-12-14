import type { ProcessDefinition } from '../engine';
export const PR_08_REQUISICAO_PAGAMENTO: ProcessDefinition = {
  code: 'PR-08', name: 'Requisição até pagamento', domain: 'PROC',
  initialState: 'requisicao_submetida', terminalStates: ['pago','cancelado'],
  states: ['requisicao_submetida','validacao_stock','cabimento_aprovado','em_cotacao','adjudicada','ordem_compra_emitida','em_transito','recebida','factura_recebida','conferida','paga','cancelado'],
  evidenceTypes: { requisicao: 'Requisição aprovada', stock_check: 'Verificação de stock', cabimento: 'Cabimento orçamental', coticas: 'Cotações', mapa: 'Mapa comparativo', adjudicacao: 'Adjudicação', ordem_compra: 'Ordem de compra', recepcao: 'Confirmação de recepção', factura: 'Factura do fornecedor', conferencia: 'Conferência factura-ordem-recepção', pagamento: 'Comprovativo de pagamento' },
  transitions: [
    { from: 'requisicao_submetida', to: 'validacao_stock', action: 'verificar_stock', allowedRoles: ['admin','warehouse_manager'] },
    { from: 'validacao_stock', to: 'cabimento_aprovado', action: 'aprovar_cabimento', allowedRoles: ['admin','finance_manager'], requiredEvidence: ['cabimento'] },
    { from: 'cabimento_aprovado', to: 'em_cotacao', action: 'iniciar_cotacao', allowedRoles: ['admin','buyer','procurement_manager'] },
    { from: 'em_cotacao', to: 'adjudicada', action: 'adjudicar', allowedRoles: ['admin','procurement_manager','procurement_director'], requiredEvidence: ['coticas','mapa','adjudicacao'] },
    { from: 'adjudicada', to: 'ordem_compra_emitida', action: 'emitir_oc', allowedRoles: ['admin','buyer'], requiredEvidence: ['ordem_compra'] },
    { from: 'ordem_compra_emitida', to: 'em_transito', action: 'despachar_fornecedor', allowedRoles: ['admin','buyer'] },
    { from: 'em_transito', to: 'recebida', action: 'registar_recepcao', allowedRoles: ['admin','warehouse_operator'], requiredEvidence: ['recepcao'] },
    { from: 'recebida', to: 'factura_recebida', action: 'receber_factura', allowedRoles: ['admin','accountant'] },
    { from: 'factura_recebida', to: 'conferida', action: 'conferir', allowedRoles: ['admin','accountant'], requiredEvidence: ['conferencia'] },
    { from: 'conferida', to: 'paga', action: 'pagar', allowedRoles: ['admin','finance_manager','treasury_clerk'], requiredEvidence: ['pagamento'] },
  ],
};
