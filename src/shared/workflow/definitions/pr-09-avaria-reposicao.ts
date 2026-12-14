import type { ProcessDefinition } from '../engine';
export const PR_09_AVARIA_REPOSICAO: ProcessDefinition = {
  code: 'PR-09', name: 'Avaria até activo disponível', domain: 'CMMS',
  initialState: 'avaria_reportada', terminalStates: ['activo_disponivel','cancelada'],
  states: ['avaria_reportada','imobilizada','ot_aberta','diagnostico_concluido','pecas_reservadas','em_execucao','teste_concluido','activo_disponivel','cancelada'],
  evidenceTypes: { reporte: 'Reporte de avaria', imobilizacao: 'Registo de imobilização', ot: 'Ordem de trabalho', diagnostico: 'Diagnóstico técnico', reservas: 'Reservas de peças', execucao: 'Registo de execução', teste: 'Relatório de teste', libertacao: 'Libertação técnica' },
  transitions: [
    { from: 'avaria_reportada', to: 'imobilizada', action: 'imobilizar', allowedRoles: ['admin','fleet_manager','operations_manager'] },
    { from: 'imobilizada', to: 'ot_aberta', action: 'abrir_ot', allowedRoles: ['admin','maintenance_manager'], requiredEvidence: ['imobilizacao'] },
    { from: 'ot_aberta', to: 'diagnostico_concluido', action: 'diagnosticar', allowedRoles: ['admin','mechanic','maintenance_manager'], requiredEvidence: ['diagnostico'] },
    { from: 'diagnostico_concluido', to: 'pecas_reservadas', action: 'reservar_pecas', allowedRoles: ['admin','mechanic','warehouse_operator'], requiredEvidence: ['reservas'] },
    { from: 'pecas_reservadas', to: 'em_execucao', action: 'iniciar_execucao', allowedRoles: ['admin','mechanic'] },
    { from: 'em_execucao', to: 'teste_concluido', action: 'concluir_teste', allowedRoles: ['admin','mechanic','maintenance_manager'], requiredEvidence: ['execucao','teste'] },
    { from: 'teste_concluido', to: 'activo_disponivel', action: 'libertar_activo', allowedRoles: ['admin','maintenance_manager','fleet_manager'], requiredEvidence: ['libertacao'] },
  ],
};
