/** PR-09 — Avaria até activo disponível */
import type { ProcessDefinition } from '../engine';
export const PR_09_AVARIA_REPOSICAO: ProcessDefinition = {
  code: 'PR-09', name: 'Avaria até activo disponível', domain: 'CMMS',
  initialState: 'avaria_reportada', terminalStates: ['activo_disponivel','cancelada'],
  states: ['avaria_reportada','veiculo_imobilizado','ot_aberta','diagnostico_concluido','pecas_reservadas','em_execucao','teste_realizado','tecnico_liberou','activo_disponivel','cancelada'],
  evidenceTypes: { avaria:'Relatório avaria', imobilizacao:'Imobilização', ot:'Ordem trabalho', diagnostico:'Diagnóstico', reservas:'Reservas peças', execucao:'Execução', teste:'Teste', liberacao:'Liberação técnica' },
  transitions: [
    { from:'avaria_reportada', to:'veiculo_imobilizado', action:'imobilizar', allowedRoles:['admin','fleet_manager','operations_manager'], requiredEvidence:['avaria','imobilizacao'] },
    { from:'veiculo_imobilizado', to:'ot_aberta', action:'abrir_ot', allowedRoles:['admin','maintenance_manager','mechanic'], requiredEvidence:['ot'] },
    { from:'ot_aberta', to:'diagnostico_concluido', action:'diagnosticar', allowedRoles:['admin','maintenance_manager','mechanic'], requiredEvidence:['diagnostico'] },
    { from:'diagnostico_concluido', to:'pecas_reservadas', action:'reservar_pecas', allowedRoles:['admin','maintenance_manager','warehouse_manager'], requiredEvidence:['reservas'] },
    { from:'pecas_reservadas', to:'em_execucao', action:'iniciar_execucao', allowedRoles:['admin','maintenance_manager','mechanic'] },
    { from:'em_execucao', to:'teste_realizado', action:'concluir_execucao', allowedRoles:['admin','maintenance_manager','mechanic'], requiredEvidence:['execucao'] },
    { from:'teste_realizado', to:'tecnico_liberou', action:'realizar_teste', allowedRoles:['admin','maintenance_manager'], requiredEvidence:['teste'] },
    { from:'tecnico_liberou', to:'activo_disponivel', action:'libertar_activo', allowedRoles:['admin','fleet_director','maintenance_manager'], requiredEvidence:['liberacao'] },
  ],
};
