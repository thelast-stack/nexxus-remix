/** PR-04 — Armazenagem */
import type { ProcessDefinition } from '../engine';
export const PR_04_ARMAZENAGEM: ProcessDefinition = {
  code: 'PR-04', name: 'Armazenagem — recepção até expedição', domain: 'WMS',
  initialState: 'esperada', terminalStates: ['reconciliada','rejeitada'],
  states: ['esperada','em_recepcao','em_inspecao','aceite','quarentena','armazenada','reservada','em_picking','expedida','reconciliada','rejeitada'],
  evidenceTypes: { aviso:'Aviso chegada', guia:'Guia', recepcao:'Recepção', checklist:'Checklist', etiqueta:'Etiqueta', movimentos:'Movimentos', saida:'Ordem saída', picking:'Picking', expedicao:'Expedição', inventario:'Inventário' },
  transitions: [
    { from:'esperada', to:'em_recepcao', action:'iniciar_recepcao', allowedRoles:['admin','warehouse_manager','warehouse_operator'] },
    { from:'em_recepcao', to:'em_inspecao', action:'inspecionar', allowedRoles:['admin','warehouse_manager','warehouse_operator'] },
    { from:'em_inspecao', to:'aceite', action:'aceitar', allowedRoles:['admin','warehouse_manager'], requiredEvidence:['recepcao','checklist'] },
    { from:'em_inspecao', to:'quarentena', action:'quarentena', allowedRoles:['admin','warehouse_manager','quality_manager'] },
    { from:'aceite', to:'armazenada', action:'armazenar', allowedRoles:['admin','warehouse_manager','warehouse_operator'], requiredEvidence:['etiqueta'] },
    { from:'quarentena', to:'armazenada', action:'libertar_quarentena', allowedRoles:['admin','warehouse_manager','quality_manager'] },
    { from:'armazenada', to:'reservada', action:'reservar', allowedRoles:['admin','warehouse_manager'] },
    { from:'reservada', to:'em_picking', action:'iniciar_picking', allowedRoles:['admin','warehouse_manager','warehouse_operator'], requiredEvidence:['picking'] },
    { from:'em_picking', to:'expedida', action:'expedir', allowedRoles:['admin','warehouse_manager','warehouse_operator'], requiredEvidence:['expedicao'] },
    { from:'expedida', to:'reconciliada', action:'reconciliar', allowedRoles:['admin','warehouse_manager'], requiredEvidence:['inventario'] },
  ],
};
