/** PR-02 — Contentores */
import type { ProcessDefinition } from '../engine';
export const PR_02_CONTENTORES: ProcessDefinition = {
  code: 'PR-02', name: 'Contentores — reserva até devolução', domain: 'TMS',
  initialState: 'instrucao_recebida', terminalStates: ['fechado', 'cancelado'],
  states: ['instrucao_recebida','reserva_confirmada','aguardar_levantamento','levantado','em_transito','entregue','aguardar_vazio','devolvido','em_acerto','fechado','cancelado'],
  evidenceTypes: { instrucao:'Instrução', reserva:'Reserva', eir:'EIR/Interchange', selo:'Selo', guia:'Guia', pod:'POD', devolucao:'Comprovativo devolução', encargos:'Encargos' },
  transitions: [
    { from:'instrucao_recebida', to:'reserva_confirmada', action:'confirmar_reserva', allowedRoles:['admin','operations_manager','traffic_controller'], requiredEvidence:['instrucao','reserva'] },
    { from:'reserva_confirmada', to:'aguardar_levantamento', action:'planear_levantamento', allowedRoles:['admin','operations_manager','traffic_controller'] },
    { from:'aguardar_levantamento', to:'levantado', action:'levantar', allowedRoles:['admin','operations_manager','driver'], requiredEvidence:['eir','selo'] },
    { from:'levantado', to:'em_transito', action:'despachar', allowedRoles:['admin','operations_manager','dispatcher'] },
    { from:'em_transito', to:'entregue', action:'registar_entrega', allowedRoles:['admin','operations_manager','driver'], requiredEvidence:['pod'] },
    { from:'entregue', to:'aguardar_vazio', action:'aguardar_vazio', allowedRoles:['admin','operations_manager'] },
    { from:'aguardar_vazio', to:'devolvido', action:'devolver', allowedRoles:['admin','operations_manager','driver'], requiredEvidence:['devolucao'] },
    { from:'devolvido', to:'em_acerto', action:'iniciar_acerto', allowedRoles:['admin','operations_manager'], requiredEvidence:['encargos'] },
    { from:'em_acerto', to:'fechado', action:'fechar', allowedRoles:['admin','operations_manager','finance_manager'] },
  ],
};
