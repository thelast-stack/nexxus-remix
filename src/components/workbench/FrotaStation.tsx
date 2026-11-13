import React, { useState } from 'react';
import {
  Truck,
  PlusCircle,
  Wrench,
  Calendar,
  ShieldCheck,
  Fuel,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ArrowRight,
} from 'lucide-react';
import { Vehicle } from '../../types';
import { fleetService } from '../../services/fleetService';
import { db } from '../../services/storage';

interface FrotaStationProps {
  vehicles: Vehicle[];
  onRefresh: () => void;
  onNavigateModule: (id: string) => void;
  showToast: (msg: string) => void;
}

export const FrotaStation: React.FC<FrotaStationProps> = ({
  vehicles,
  onRefresh,
  onNavigateModule,
  showToast,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [plate, setPlate] = useState('55-ZZ-99');
  const [model, setModel] = useState('DAF XF 530 Super Space Cab');
  const [type, setType] = useState<Vehicle['type']>('Trator');
  const [year, setYear] = useState(2024);
  const [odometer, setOdometer] = useState(45000);
  const [tankCapacity, setTankCapacity] = useState(700);
  const [adding, setAdding] = useState(false);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    try {
      await fleetService.addVehicle({
        plate,
        model,
        type,
        year,
        currentOdometerKm: odometer,
        tankCapacityLiters: tankCapacity,
        currentFuelLiters: Math.round(tankCapacity * 0.75),
      });
      onRefresh();
      setShowAddModal(false);
      showToast(`Viatura ${plate} registada com sucesso na frota!`);
    } catch (err: any) {
      showToast(`Erro ao adicionar viatura: ${err.message}`);
    } finally {
      setAdding(false);
    }
  };

  const handleSendToMaintenance = async (veh: Vehicle) => {
    try {
      veh.status = 'manutencao';
      veh.checklistApproved = false;
      await db.saveVehicle(veh);

      const os = {
        id: `os-${Date.now()}`,
        vehicleId: veh.id,
        type: 'PREVENTIVA' as const,
        description: `Manutenção Preventiva Programada do Ativo (${veh.model}).`,
        estimatedCost: 450.0,
        status: 'SOLICITADA' as const,
        openedAt: new Date().toISOString(),
      };
      await db.saveMaintenance(os);
      onRefresh();
      showToast(`Viatura ${veh.plate} imobilizada e enviada para Ordem de Serviço na Manutenção!`);
    } catch (err: any) {
      showToast(`Erro ao enviar para manutenção: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Station Header */}
      <div className="rounded-xl border border-[#222731] bg-[#12151B] p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1E232B] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                Módulo 07 · Gestão de Frota &amp; Ativos Pesados
              </span>
            </div>
            <h2 className="text-lg font-bold text-white mt-1 font-mono">Frota — Registo de Ativos &amp; Conformidade Técnica</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Gestão patrimonial de camiões, prazos de inspeção técnica (IPO), seguro, odómetros e estado operacional.
            </p>
          </div>
        </div>

        {/* Action Header */}
        <div className="mt-5 flex items-center justify-between">
          <span className="text-xs font-mono text-slate-400">
            Total de Ativos: <strong className="text-white">{vehicles.length} viaturas</strong>
          </span>

          <button
            onClick={() => setShowAddModal(true)}
            className="rounded-lg bg-amber-500 hover:bg-amber-400 px-4 py-2 text-xs font-mono font-bold text-slate-950 transition flex items-center gap-2 cursor-pointer shadow-sm shadow-amber-500/20"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Adicionar Viatura à Frota</span>
          </button>
        </div>

        {/* Fleet Grid */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          {vehicles.map((veh) => (
            <div
              key={veh.id}
              className="rounded-xl border border-[#222731] bg-[#151820] p-4 space-y-3"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-base text-white font-mono">{veh.plate}</strong>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        veh.status === 'disponivel'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                          : veh.status === 'em_rota'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/25'
                      }`}
                    >
                      {veh.status}
                    </span>
                  </div>
                  <span className="text-slate-300 font-sans block mt-0.5">{veh.model}</span>
                </div>

                <span className="rounded bg-[#0E1116] px-2 py-1 text-[11px] text-slate-400 border border-[#222731] font-mono">
                  {veh.type} · {veh.year}
                </span>
              </div>

              {/* Technical Specifications */}
              <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#0E1116] p-3 rounded-lg border border-[#222731]">
                <div>
                  <span className="text-slate-500 block">Odómetro Acumulado:</span>
                  <strong className="text-white font-mono">{veh.currentOdometerKm.toLocaleString()} km</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Combustível / Nível:</span>
                  <strong className="text-amber-400 font-mono">
                    {veh.currentFuelLiters}L / {veh.tankCapacityLiters}L ({veh.fuelLevelPercent}%)
                  </strong>
                </div>
                <div className="border-t border-[#1E232B] pt-1">
                  <span className="text-slate-500 block">Inspecção IPO:</span>
                  <span className="text-emerald-400 font-bold font-mono">{veh.inspectionDueDate}</span>
                </div>
                <div className="border-t border-[#1E232B] pt-1">
                  <span className="text-slate-500 block">Seguro de Frota:</span>
                  <span className="text-slate-300 font-mono">{veh.insuranceDueDate}</span>
                </div>
              </div>

              {/* Status and Actions */}
              <div className="flex items-center justify-between border-t border-[#1E232B] pt-2">
                <span className="text-[11px] text-slate-400">
                  Checklist: {veh.checklistApproved ? '✓ Válido' : '✗ Pendente / Reprovado'}
                </span>

                {veh.status !== 'manutencao' ? (
                  <button
                    onClick={() => handleSendToMaintenance(veh)}
                    className="rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 px-2.5 py-1 text-[11px] font-mono font-bold text-amber-300 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Wrench className="h-3 w-3" />
                    <span>Enviar p/ Manutenção</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onNavigateModule('manutencao')}
                    className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-2.5 py-1 text-[11px] font-mono font-bold text-rose-300 transition cursor-pointer"
                  >
                    Em Oficina (Ver OS) →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Add Vehicle */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-[#222731] bg-[#12151B] p-5 shadow-2xl space-y-4 font-sans text-xs">
            <div className="flex justify-between items-center border-b border-[#1E232B] pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <Truck className="h-4 w-4 text-amber-400" />
                Registar Novo Camião na Frota
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddVehicle} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Matrícula:</label>
                  <input
                    type="text"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value)}
                    className="w-full rounded border border-[#222731] bg-[#0E1116] px-3 py-2 text-white font-mono uppercase focus:border-amber-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Ano:</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full rounded border border-[#222731] bg-[#0E1116] px-3 py-2 text-white font-mono focus:border-amber-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Marca e Modelo:</label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full rounded border border-[#222731] bg-[#0E1116] px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Tipo de Veículo:</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full rounded border border-[#222731] bg-[#0E1116] px-3 py-2 text-white font-mono focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Trator">Trator Rodoviário</option>
                    <option value="Reboque Frigo">Semirreboque Frigorífico</option>
                    <option value="Rígido">Rígido de Distribuição</option>
                    <option value="Cisterna">Cisterna ADR</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Capacidade do Depósito (L):</label>
                  <input
                    type="number"
                    value={tankCapacity}
                    onChange={(e) => setTankCapacity(Number(e.target.value))}
                    className="w-full rounded border border-[#222731] bg-[#0E1116] px-3 py-2 text-white font-mono focus:border-amber-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Odómetro Inicial (km):</label>
                <input
                  type="number"
                  value={odometer}
                  onChange={(e) => setOdometer(Number(e.target.value))}
                  className="w-full rounded border border-[#222731] bg-[#0E1116] px-3 py-2 text-white font-mono focus:border-amber-500 focus:outline-none"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 rounded-lg border border-[#222731] bg-[#151820] py-2 text-slate-300 font-mono font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="flex-1 rounded-lg bg-amber-500 hover:bg-amber-400 py-2 text-slate-950 font-mono font-bold transition shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {adding ? 'A registar...' : 'Gravar Viatura'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
