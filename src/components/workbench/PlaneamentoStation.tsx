import React, { useState } from 'react';
import {
  Compass,
  Truck,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Send,
  Navigation,
  Clock,
  ShieldCheck,
  AlertOctagon,
  ArrowRight,
  FileText,
  Wallet,
  ExternalLink,
} from 'lucide-react';
import { Driver, TransportOrder, Vehicle } from '../../types';
import { orderService } from '../../services/orderService';
import { driverService } from '../../services/driverService';
import { TransportDocumentsModal } from '../modals/TransportDocumentsModal';
import { CashAdvanceModal } from '../modals/CashAdvanceModal';

interface PlaneamentoStationProps {
  orders: TransportOrder[];
  vehicles: Vehicle[];
  drivers: Driver[];
  onRefresh: () => void;
  onNavigateModule: (id: string) => void;
  showToast: (msg: string) => void;
}

export const PlaneamentoStation: React.FC<PlaneamentoStationProps> = ({
  orders,
  vehicles,
  drivers,
  onRefresh,
  onNavigateModule,
  showToast,
}) => {
  // Orders eligible for planning: 'pago', 'proforma_emitida' or 'cotacao'
  const eligibleOrders = orders.filter((o) => o.status === 'pago' || o.status === 'cotacao' || o.status === 'proforma_emitida');
  const activeDispatchedOrders = orders.filter((o) => o.status === 'em_transito');

  const [selectedOrderId, setSelectedOrderId] = useState<string>(eligibleOrders[0]?.id || '');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [dispatching, setDispatching] = useState(false);

  // Active Modals state
  const [docModalOrder, setDocModalOrder] = useState<TransportOrder | null>(null);
  const [cashAdvanceOrder, setCashAdvanceOrder] = useState<TransportOrder | null>(null);

  // Selected Order object
  const currentOrder = orders.find((o) => o.id === selectedOrderId);
  const currentVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const currentDriver = drivers.find((d) => d.id === selectedDriverId);

  // Strict 3-point Dependency Validation
  const isVehicleAvailable = currentVehicle?.status === 'disponivel';
  const isChecklistApproved = currentVehicle?.checklistApproved === true;
  const isDriverCompliant = currentDriver ? driverService.checkCompliance(currentDriver).isCompliant : false;
  const canDispatch =
    currentOrder &&
    currentVehicle &&
    currentDriver &&
    isVehicleAvailable &&
    isChecklistApproved &&
    isDriverCompliant;

  const handleDispatch = async () => {
    if (!selectedOrderId || !selectedVehicleId || !selectedDriverId) {
      showToast('Por favor selecione a carga, a viatura e o motorista.');
      return;
    }

    setDispatching(true);
    try {
      const result = await orderService.dispatchOrder(
        selectedOrderId,
        selectedVehicleId,
        selectedDriverId
      );
      onRefresh();
      showToast(
        `Despacho efetuado com sucesso! Manifesto digital enviado para a App do Motorista (${currentDriver?.name}).`
      );
      // Reset selection
      setSelectedOrderId('');
      setSelectedVehicleId('');
      setSelectedDriverId('');
    } catch (err: any) {
      showToast(`Bloqueio Operacional: ${err.message}`);
    } finally {
      setDispatching(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Station Header */}
      <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#26333F] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#6FA37A]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#6FA37A]">
                Módulo 04 · Cluster Operação
              </span>
            </div>
            <h2 className="text-lg font-bold text-white mt-1">Rotas &amp; Planeamento — Despacho Operacional</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Emparelhamento algorítmico: Carga Paga + Viatura Aprovada em Checklist + Motorista com Horas Legais.
            </p>
          </div>
        </div>

        {/* 3 Dependencies Status Bar */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
          <div
            className={`rounded-lg border p-3 flex items-center gap-3 ${
              selectedVehicleId && isVehicleAvailable
                ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300'
                : 'border-[#26333F] bg-[#182430] text-slate-400'
            }`}
          >
            <Truck className="h-5 w-5 flex-shrink-0" />
            <div>
              <span className="text-[11px] block">1. Disponibilidade de Frota</span>
              <strong className="text-white text-xs">
                {currentVehicle ? `${currentVehicle.plate} (${currentVehicle.status})` : 'Nenhuma viatura selecionada'}
              </strong>
            </div>
          </div>

          <div
            className={`rounded-lg border p-3 flex items-center gap-3 ${
              selectedVehicleId && isChecklistApproved
                ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300'
                : 'border-[#26333F] bg-[#182430] text-slate-400'
            }`}
          >
            <ShieldCheck className="h-5 w-5 flex-shrink-0" />
            <div>
              <span className="text-[11px] block">2. Inspecção Pré-Viagem (Checklist)</span>
              <strong className="text-white text-xs">
                {currentVehicle
                  ? isChecklistApproved
                    ? 'Aprovado para circulação'
                    : 'Pendente ou reprovado'
                  : 'A aguardar viatura'}
              </strong>
            </div>
          </div>

          <div
            className={`rounded-lg border p-3 flex items-center gap-3 ${
              selectedDriverId && isDriverCompliant
                ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300'
                : 'border-[#26333F] bg-[#182430] text-slate-400'
            }`}
          >
            <UserCheck className="h-5 w-5 flex-shrink-0" />
            <div>
              <span className="text-[11px] block">3. Tacógrafo Digital (Reg. CE 561)</span>
              <strong className="text-white text-xs">
                {currentDriver
                  ? `${currentDriver.name} (${currentDriver.drivingHoursToday}h / 9h)`
                  : 'Nenhum condutor selecionado'}
              </strong>
            </div>
          </div>
        </div>

        {/* Dispatch Console Form */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-5 font-sans text-xs">
          {/* Step 1: Select Eligible Order */}
          <div className="rounded-lg border border-[#26333F] bg-[#182430] p-4 space-y-3">
            <span className="font-bold text-slate-200 uppercase tracking-wider text-[11px] block border-b border-[#26333F] pb-2">
              Passo 1: Selecionar Carga Elegível (Paga)
            </span>

            {eligibleOrders.length === 0 ? (
              <div className="p-4 text-center text-slate-500 text-xs">
                Não existem cargas pagas prontas para despacho.{' '}
                <button
                  onClick={() => onNavigateModule('proforma')}
                  className="text-[#5B8FBF] underline block mt-1"
                >
                  Validar pagamento na Proforma →
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1 font-mono">
                {eligibleOrders.map((ord) => (
                  <div
                    key={ord.id}
                    onClick={() => setSelectedOrderId(ord.id)}
                    className={`rounded border p-3 cursor-pointer transition ${
                      selectedOrderId === ord.id
                        ? 'border-[#6FA37A] bg-[#6FA37A]/20 text-white font-bold'
                        : 'border-[#26333F] bg-[#131C24] text-slate-300 hover:bg-[#182430]'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-white font-bold">{ord.trackingCode}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                        ord.status === 'pago'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : ord.status === 'proforma_emitida'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      }`}>
                        {ord.status === 'pago' ? '✓ Aprovado Comercial' : ord.status === 'proforma_emitida' ? 'Pro-forma Emitida' : ord.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-sans mt-1">{ord.clientName}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {ord.originCity.split(' ')[0]} → {ord.destinationCity.split(' ')[0]} ({ord.distanceKm} km)
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Step 2: Select Vehicle (Requires checklistApproved === true) */}
          <div className="rounded-lg border border-[#26333F] bg-[#182430] p-4 space-y-3">
            <div className="flex justify-between items-center border-b border-[#26333F] pb-2">
              <span className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
                Passo 2: Atribuir Viatura da Frota
              </span>
              <button
                onClick={() => onNavigateModule('checklist')}
                className="text-[10.5px] text-emerald-400 hover:underline"
              >
                Fazer Checklist →
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1 font-mono">
              {vehicles.map((veh) => {
                const isSelected = selectedVehicleId === veh.id;
                const isOk = veh.status === 'disponivel' && veh.checklistApproved;
                return (
                  <div
                    key={veh.id}
                    onClick={() => setSelectedVehicleId(veh.id)}
                    className={`rounded border p-3 cursor-pointer transition ${
                      isSelected
                        ? 'border-[#6FA37A] bg-[#6FA37A]/20 text-white font-bold'
                        : !isOk
                        ? 'border-rose-900/40 bg-rose-950/10 text-slate-500'
                        : 'border-[#26333F] bg-[#131C24] text-slate-300 hover:bg-[#182430]'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <strong className="text-white">{veh.plate}</strong>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                          veh.status === 'disponivel'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {veh.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-sans mt-0.5">{veh.model}</div>
                    <div className="text-[10.5px] text-slate-400 mt-1 flex justify-between">
                      <span>Checklist: {veh.checklistApproved ? '✓ Aprovado' : '✗ Reprovado/Pendente'}</span>
                      <span>{veh.currentFuelLiters}L ({veh.fuelLevelPercent}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 3: Select Driver (Tachograph Compliance Check) */}
          <div className="rounded-lg border border-[#26333F] bg-[#182430] p-4 space-y-3">
            <div className="flex justify-between items-center border-b border-[#26333F] pb-2">
              <span className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
                Passo 3: Atribuir Motorista Qualificado
              </span>
              <button
                onClick={() => onNavigateModule('motoristas')}
                className="text-[10.5px] text-purple-400 hover:underline"
              >
                Auditar Tacógrafo →
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1 font-mono">
              {drivers.map((drv) => {
                const isSelected = selectedDriverId === drv.id;
                const remaining = Math.max(0, 9.0 - drv.drivingHoursToday);
                const isCompliant = drv.drivingHoursToday < 9.0 && drv.status !== 'bloqueado_horas';
                return (
                  <div
                    key={drv.id}
                    onClick={() => setSelectedDriverId(drv.id)}
                    className={`rounded border p-3 cursor-pointer transition ${
                      isSelected
                        ? 'border-[#6FA37A] bg-[#6FA37A]/20 text-white font-bold'
                        : !isCompliant
                        ? 'border-rose-900/40 bg-rose-950/10 text-slate-500'
                        : 'border-[#26333F] bg-[#131C24] text-slate-300 hover:bg-[#182430]'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <strong className="text-white font-sans">{drv.name}</strong>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                          isCompliant ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {isCompliant ? 'Disponível' : 'Bloqueado Horas'}
                      </span>
                    </div>
                    <div className="text-[10.5px] text-slate-400 mt-1 flex justify-between">
                      <span>Condução Hoje: {drv.drivingHoursToday}h / 9.0h</span>
                      <span className={remaining < 2 ? 'text-amber-400' : 'text-emerald-400'}>
                        Resta: {remaining.toFixed(1)}h
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dispatch Action Bar */}
        <div className="mt-5 border-t border-[#26333F] pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-400 font-mono">
            {canDispatch ? (
              <span className="text-emerald-400 flex items-center gap-1.5 font-bold">
                <CheckCircle2 className="h-4 w-4" />
                Todas as 3 dependências validadas. Pronto para emitir manifesto digital.
              </span>
            ) : (
              <span className="text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" />
                Selecione uma carga válida, uma viatura com checklist aprovado e um motorista com horas legais.
              </span>
            )}
          </div>

          <button
            onClick={handleDispatch}
            disabled={!canDispatch || dispatching}
            className={`rounded-lg px-6 py-2.5 font-bold text-xs transition flex items-center gap-2 shadow-lg cursor-pointer ${
              canDispatch
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950'
                : 'bg-[#26333F] text-slate-500 cursor-not-allowed'
            }`}
          >
            <Send className="h-4 w-4" />
            <span>{dispatching ? 'A emitir manifesto...' : 'Despachar Carga para App do Motorista'}</span>
          </button>
        </div>
      </div>

      {/* Dispatched Live Routes Table */}
      <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-[#26333F] pb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <Navigation className="h-4 w-4 text-[#6FA37A]" />
            Viagens em Trânsito Ativas na Estrada
          </h3>
          <button
            onClick={() => onNavigateModule('app-motorista')}
            className="text-xs text-[#6FA37A] hover:underline font-mono"
          >
            Abrir App do Motorista →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeDispatchedOrders.map((ord) => (
            <div
              key={ord.id}
              className="rounded-lg border border-[#26333F] bg-[#182430] p-4 text-xs font-mono space-y-3"
            >
              <div className="flex justify-between items-center">
                <strong className="text-white text-sm">{ord.trackingCode}</strong>
                <span className="rounded bg-sky-500/20 text-sky-300 px-2 py-0.5 text-[10px] font-bold">
                  Em Trânsito
                </span>
              </div>
              <div className="text-slate-300 font-sans">{ord.clientName}</div>

              <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#0B1119] p-2.5 rounded border border-[#26333F]">
                <div>
                  <span className="text-slate-500 block">Viatura:</span>
                  <strong className="text-white">{ord.assignedVehicleId}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Motorista:</span>
                  <strong className="text-white">{ord.assignedDriverId}</strong>
                </div>
                <div className="col-span-2 border-t border-[#26333F] pt-1">
                  <span className="text-slate-500 block">Itinerário:</span>
                  <span className="text-slate-300">
                    {ord.originCity} → {ord.destinationCity} ({ord.distanceKm} km)
                  </span>
                </div>
              </div>

              {/* Action Buttons: Documents & Cash Advance */}
              <div className="flex items-center gap-2 pt-1 border-t border-[#26333F]">
                <button
                  onClick={() => setDocModalOrder(ord)}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-[#213242] hover:bg-[#2C4257] text-white py-1.5 px-2 text-[11px] font-bold transition cursor-pointer"
                  title="Emitir ou Imprimir Guia de Transporte AGT, Manifesto CMR ou POD"
                >
                  <FileText className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Documentos Oficiais</span>
                </button>

                <button
                  onClick={() => setCashAdvanceOrder(ord)}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-[#262F1F] hover:bg-[#324029] text-amber-300 border border-amber-500/30 py-1.5 px-2 text-[11px] font-bold transition cursor-pointer"
                  title="Gerir Fundo de Maneio e Despesas do Motorista"
                >
                  <Wallet className="h-3.5 w-3.5 text-amber-400" />
                  <span>Fundo de Maneio</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Render Document Modal */}
      {docModalOrder && (
        <TransportDocumentsModal
          order={docModalOrder}
          vehicle={vehicles.find((v) => v.id === docModalOrder.assignedVehicleId || v.plate === docModalOrder.assignedVehicleId)}
          driver={drivers.find((d) => d.id === docModalOrder.assignedDriverId || d.name === docModalOrder.assignedDriverId)}
          onClose={() => setDocModalOrder(null)}
          showToast={showToast}
        />
      )}

      {/* Render Cash Advance Modal */}
      {cashAdvanceOrder && (
        <CashAdvanceModal
          order={cashAdvanceOrder}
          driverName={drivers.find((d) => d.id === cashAdvanceOrder.assignedDriverId)?.name || cashAdvanceOrder.assignedDriverId}
          onClose={() => setCashAdvanceOrder(null)}
          showToast={showToast}
          userRole="operador"
        />
      )}
    </div>
  );
};
