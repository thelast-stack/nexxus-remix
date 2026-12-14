/** PR-08 — Requisição até pagamento */
import type { ProcessDefinition } from '../engine';
export const PR_08_REQUISICAO_PAGAMENTO: ProcessDefinition = {
  code: 'PR-08', name: 'Requisição até pagamento', domain: 'PROC',
  initialState: 'requisicao_submetida', terminalStates: ['pago','cancelado'],
  states: ['requisicao_submetida','stock_verificado','orcamento_validado','cotas_obtidas','adjudicada','ordem_compra_emitida','recepcao_confirmada','factura_conferida','pago','cancelado'],
  evidenceTypes: { requisicao:'Requisição', stock:'Verificação stock', orcamento:'Cabimento orçamental', cotas:'Cotações', adjudicacao:'Adjudicação', ordem_compra:'Ordem compra', recepcao:'Recepção', factura:'Factura', pagamento:'Pagamento' },
  transitions: [
    { from:'requisicao_submetida', to:'stock_verificado', action:'verificar_stock', allowedRoles:['admin','warehouse_manager'], requiredEvidence:['requisicao','stock'] },
    { from:'stock_verificado', to:'orcamento_validado', action:'validar_orcamento', allowedRoles:['admin','finance_manager'], requiredEvidence:['orcamento'] },
    { from:'orcamento_validado', to:'cotas_obtidas', action:'obter_cotas', allowedRoles:['admin','procurement_manager','buyer'], requiredEvidence:['cotas'] },
    { from:'cotas_obtidas', to:'adjudicada', action:'adjudicar', allowedRoles:['admin','procurement_director','procurement_manager'], requiredEvidence:['adjudicacao'] },
    { from:'adjudicada', to:'ordem_compra_emitida', action:'emitir_ordem', allowedRoles:['admin','procurement_manager','buyer'], requiredEvidence:['ordem_compra'] },
    { from:'ordem_compra_emitida', to:'recepcao_confirmada', action:'confirmar_recepcao', allowedRoles:['admin','warehouse_manager','warehouse_operator'], requiredEvidence:['recepcao'] },
    { from:'recepcao_confirmada', to:'factura_conferida', action:'conferir_factura', allowedRoles:['admin','finance_manager','accountant'], requiredEvidence:['factura'] },
    { from:'factura_conferida', to:'pago', action:'pagar', allowedRoles:['admin','finance_director','finance_manager','treasury_clerk'], requiredEvidence:['pagamento'] },
  ],
};
