import React, { useState, useEffect } from 'react';
import {
  Fuel,
  PlusCircle,
  TrendingDown,
  AlertTriangle,
  FileSpreadsheet,
  CheckCircle2,
  DollarSign,
  Truck,
  ShieldAlert,
  Scan,
  FileText,
  Lock,
  Unlock,
  Zap,
  Radio,
  Check,
} from 'lucide-react';
import { FuelRecord, Vehicle } from '../../types';
import { fleetService } from '../../services/fleetService';

interface CombustivelStationProps {
  vehicles: Vehicle[];
  fuelRecords: FuelRecord[];
  onRefresh: () => void;
  onNavigateModule: (id: string) => void;
  showToast: (msg: string) => void;
  initialSubView?: 'REGISTOS' | 'ANTI_THEFT' | 'THREE_WAY_MATCH';
}

export const CombustivelStation: React.FC<CombustivelStationProps> = ({
  vehicles,
  fuelRecords,
  onRefresh,
  onNavigateModule,
  showToast,
  initialSubView,
}) => {
  const safeRecords = fuelRecords || [];
  const safeVehicles = vehicles || [];

  const [activeSubView, setActiveSubView] = useState<'REGISTOS' | 'ANTI_THEFT' | 'THREE_WAY_MATCH'>(initialSubView || 'REGISTOS');

  useEffect(() => {
    if (initialSubView) {
      setActiveSubView(initialSubView);
    }
  }, [initialSubView]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState(safeVehicles[0]?.id || '');
  const [liters, setLiters] = useState(380);
  const [costPerLiter, setCostPerLiter] = useState(350);
  const [stationName, setStationName] = useState('Posto Sonangol Viana (Luanda)');
  const [odometer, setOdometer] = useState(128400);
  const [adding, setAdding] = useState(false);

  // Anti-Theft CAN-Bus Probe State
  const [probeAlertActive, setProbeAlertActive] = useState(false);

  // Three-Way Matching State
  const [matchingProcessing, setMatchingProcessing] = useState(false);
  const [matchingDone, setMatchingDone] = useState(false);

  const totalFuelSpend = safeRecords.reduce((acc, r) => acc + (r.totalCost ?? (r as any).costEur ?? ((r.liters || 0) * (r.costPerLiter || 350))), 0);
  const totalLitersPumped = safeRecords.reduce((acc, r) => acc + (r.liters || 0), 0);
  const avgCostPerLiter = totalLitersPumped > 0 ? totalFuelSpend / totalLitersPumped : 350.0;

  const handleSimulateOCRMatching = () => {
    setMatchingProcessing(true);
    setMatchingDone(false);
    setTimeout(() => {
      setMatchingProcessing(false);
      setMatchingDone(true);
      showToast('✓ Reconciliação Tripla Concluída! Fatura do Posto Sonangol validada contra Sonda de Tanque (+380L) e Extrato Cartão Frota.');
    }, 1200);
  };

  const handleAddFuel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicleId) return;

    setAdding(true);
    try {
      await fleetService.addFuelRecord({
        vehicleId: selectedVehicleId,
        liters,
        costPerLiter,
        stationName,
        odometerKm: odometer,
      });
      onRefresh();
      setShowAddModal(false);
      showToast(`Abastecimento de ${liters}L registado com sucesso! Nível e odómetro atualizados.`);
    } catch (err: any) {
      showToast(`Erro ao registar combustível: ${err.message}`);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Station Header */}
      <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#26333F] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E2711D]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#E2711D]">
                Módulo 11 · Cluster Frota
              </span>
            </div>
            <h2 className="text-lg font-bold text-white mt-1">Combustível &amp; Postos de Abastecimento</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Gestão de cartões de frota (AS24, DKV, Repsol), telemetria de consumo médio (L/100km) e auditoria anti-fraude.
            </p>
          </div>
        </div>

        {/* Global Fuel Metrics */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
          <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3 text-center">
            <span className="text-[10.5px] text-slate-400 block">Total Litros Abastecidos</span>
            <strong className="text-base text-white">{totalLitersPumped.toLocaleString()} L</strong>
          </div>
          <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3 text-center">
            <span className="text-[10.5px] text-slate-400 block">Gasto Total em Combustível</span>
            <strong className="text-base text-amber-400">{Math.round(totalFuelSpend).toLocaleString('pt-AO')} Kz</strong>
          </div>
          <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3 text-center">
            <span className="text-[10.5px] text-slate-400 block">Preço Médio Ponderado</span>
            <strong className="text-base text-sky-400">{avgCostPerLiter.toFixed(1)} Kz/L</strong>
          </div>
        </div>

        {/* Sub-Views Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pt-4 border-t border-[#26333F]/70 mt-5 text-xs font-mono">
          {[
            { id: 'REGISTOS', label: '1. Registos & Abastecimentos', icon: Fuel },
            { id: 'ANTI_THEFT', label: `2. Central Anti-Furto & Sondas CAN-Bus ${probeAlertActive ? '(ALERTA ACTIVO)' : ''}`, icon: ShieldAlert },
            { id: 'THREE_WAY_MATCH', label: '3. Scanner OCR & Conciliação Tripla', icon: Scan },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubView(tab.id as any)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#26333F] text-white font-bold border border-slate-500 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-[#182430]'
                }`}
              >
                <Icon className={`h-4 w-4 ${
                  tab.id === 'ANTI_THEFT' && probeAlertActive 
                    ? 'text-rose-400 animate-pulse' 
                    : isActive 
                    ? 'text-[#E2711D]' 
                    : 'text-slate-500'
                }`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* VIEW 1: REGISTOS DE ABASTECIMENTO */}
        {activeSubView === 'REGISTOS' && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-slate-400">
                Histórico: <strong className="text-white">{fuelRecords.length} registos</strong>
              </span>

              <button
                onClick={() => setShowAddModal(true)}
                className="rounded-lg bg-[#E2711D] hover:bg-[#C86016] px-4 py-2 text-xs font-bold text-white transition flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <PlusCircle className="h-4 w-4" />
                <span>+ Registar Novo Abastecimento</span>
              </button>
            </div>

            {/* Fuel Records Table */}
            <div className="rounded-xl border border-[#26333F] bg-[#182430] p-4 overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#26333F] text-slate-400">
                    <th className="p-3">Data / Hora</th>
                    <th className="p-3">Viatura</th>
                    <th className="p-3">Posto / Rede</th>
                    <th className="p-3">Litros</th>
                    <th className="p-3">Preço/L</th>
                    <th className="p-3">Total (Kz)</th>
                    <th className="p-3">Odómetro</th>
                    <th className="p-3 text-right">Auditoria CAN-Bus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#26333F]">
                  {safeRecords.map((rec) => {
                    const veh = safeVehicles.find((v) => v.id === rec.vehicleId);
                    const dateStr = rec.timestamp
                      ? rec.timestamp.replace('T', ' ').slice(0, 16)
                      : ((rec as any).date ? `${(rec as any).date} 09:30` : 'Recente');
                    const station = rec.stationName || (rec as any).station || 'Sonangol Viana';
                    const litersVal = rec.liters || 0;
                    const totalVal = rec.totalCost ?? (rec as any).costEur ?? (litersVal * (rec.costPerLiter || 350));
                    const pricePerLiterVal = rec.costPerLiter ?? (litersVal > 0 ? totalVal / litersVal : 350);
                    const odoVal = rec.odometerKm || (veh?.currentOdometerKm ?? 132000);

                    return (
                      <tr key={rec.id} className="hover:bg-[#131C24]/60 transition">
                        <td className="p-3 text-slate-400">{dateStr}</td>
                        <td className="p-3 font-bold text-white">{veh ? `${veh.plate} (${veh.model})` : rec.vehicleId}</td>
                        <td className="p-3 text-slate-300">{station}</td>
                        <td className="p-3 font-bold text-amber-400">{litersVal} L</td>
                        <td className="p-3">{pricePerLiterVal.toFixed(1)} Kz</td>
                        <td className="p-3 font-bold text-white">{Math.round(totalVal).toLocaleString('pt-AO')} Kz</td>
                        <td className="p-3 text-slate-400">{odoVal.toLocaleString()} km</td>
                        <td className="p-3 text-right">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                            ✓ Validado CAN-Bus
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 2: CENTRAL ANTI-FURTO & SONDAS CAN-BUS */}
        {activeSubView === 'ANTI_THEFT' && (
          <div className="mt-4 space-y-4 font-sans text-xs">
            {/* Action & Simulation Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#182430] p-4 rounded-xl border border-[#26333F]">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-emerald-400" />
                  Monitorização em Tempo Real de Bocais e Sondas de Imersão (99.5% Precisão)
                </h3>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Sensores magnéticos blindados nos bocais dos depósitos e sondas digitais capacitivas integradas ao CAN-Bus da frota.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (probeAlertActive) {
                      setProbeAlertActive(false);
                      showToast('✓ Sensores do depósito e bocal normalizados! Alarme CAN-Bus reposto.');
                    } else {
                      setProbeAlertActive(true);
                      showToast('🚨 ALERTA DISPARADO: Drenagem abrupta de combustível detetada na viatura LD-42-89-AO em Catete!');
                    }
                  }}
                  className={`rounded-lg px-3.5 py-2 text-white font-bold transition flex items-center gap-2 cursor-pointer shadow-lg ${
                    probeAlertActive
                      ? 'bg-emerald-600 hover:bg-emerald-500'
                      : 'bg-rose-600 hover:bg-rose-500'
                  }`}
                >
                  {probeAlertActive ? (
                    <>
                      <Lock className="h-4 w-4" />
                      <span>Repor Sensores &amp; Trancar Bocais</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="h-4 w-4" />
                      <span>Simular Violação de Depósito / Roubo</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Alert Banner if Active */}
            {probeAlertActive && (
              <div className="rounded-xl border border-rose-500/50 bg-rose-950/40 p-4 text-rose-300 space-y-2 animate-pulse">
                <div className="flex items-center gap-2 font-bold text-sm text-rose-200">
                  <AlertTriangle className="h-5 w-5 text-rose-400" />
                  <span>ALERTA MÁXIMO DE SEGURANÇA: Drenagem Não Autorizada de Combustível</span>
                </div>
                <p className="text-xs text-rose-200">
                  Viatura: <strong>LD-42-89-AO (Volvo FH 540)</strong> · Local: <strong>EN-230, Km 74 (Catete)</strong> · Queda: <strong>-68 Litros em 14 min</strong> sem ignição ligada!
                  Corte de injeção de segurança armado preventivamente pela telemetria.
                </p>
              </div>
            )}

            {/* Grid of Vehicles Tanks */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 font-mono">
              {safeVehicles.map((v, idx) => {
                const isBreached = probeAlertActive && idx === 0;
                const tankLevel = isBreached ? 312 : (idx === 1 ? 520 : 440);
                const tankCapacity = 600;
                const pct = Math.round((tankLevel / tankCapacity) * 100);

                return (
                  <div
                    key={v.id}
                    className={`rounded-xl border p-4 transition ${
                      isBreached
                        ? 'border-rose-500/80 bg-rose-950/20'
                        : 'border-[#26333F] bg-[#182430]'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <strong className="text-white text-sm font-sans block">{v.plate}</strong>
                        <span className="text-[11px] text-slate-400 font-sans">{v.model}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isBreached
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {isBreached ? '🚨 Bocal Aberto Fora de Posto' : '✓ Bocal Selado (Geofence OK)'}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Nível Depósito:</span>
                        <strong className="text-white">{tankLevel}L / {tankCapacity}L ({pct}%)</strong>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#0B1119] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isBreached
                              ? 'bg-rose-500'
                              : pct < 25
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#26333F]/70 grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                      <div>
                        <span>Sonda CAN-Bus:</span>
                        <strong className="text-white block font-sans">99.4% Calibrada</strong>
                      </div>
                      <div>
                        <span>Consumo Médio:</span>
                        <strong className="text-amber-400 block font-sans">33.8 L/100km</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 3: SCANNER OCR & RECONCILIAÇÃO TRIPLA */}
        {activeSubView === 'THREE_WAY_MATCH' && (
          <div className="mt-4 space-y-4 font-sans text-xs">
            <div className="bg-[#182430] p-4 rounded-xl border border-[#26333F] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Scan className="h-4 w-4 text-[#E2711D]" />
                    Reconciliação Tripla de Combustível (Three-Way Matching)
                  </h3>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Cruza automaticamente o Talão do Posto (via OCR), a Variação Real no Depósito (Sonda CAN-Bus) e o Débito no Cartão Frota Sonangol.
                  </p>
                </div>

                <button
                  onClick={handleSimulateOCRMatching}
                  disabled={matchingProcessing}
                  className="rounded-lg bg-[#E2711D] hover:bg-[#C86016] px-4 py-2 text-white font-bold transition flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                >
                  <Zap className={`h-4 w-4 ${matchingProcessing ? 'animate-spin' : ''}`} />
                  <span>{matchingProcessing ? 'Processando OCR & Telemetria...' : 'Executar Reconciliação Tripla'}</span>
                </button>
              </div>

              {/* 3 Columns Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono pt-3">
                {/* 1. Talão do Posto */}
                <div className="rounded-xl border border-[#26333F] bg-[#0B1119] p-4 space-y-2">
                  <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-400 text-[10px] font-bold">
                    1. OCR Talão Posto
                  </span>
                  <strong className="text-white text-sm block font-sans">Posto Sonangol Viana</strong>
                  <ul className="text-slate-400 space-y-1 text-[11px]">
                    <li>NIF Posto: <strong className="text-white">5403140920</strong></li>
                    <li>Litros Faturados: <strong className="text-amber-400">380,0 L</strong></li>
                    <li>Preço Unitário: <strong className="text-white">350 Kz/L</strong></li>
                    <li>Valor Total: <strong className="text-white">133.000 Kz</strong></li>
                    <li>Hora Emissão: <strong className="text-white">14:21:40</strong></li>
                  </ul>
                </div>

                {/* 2. Sonda CAN-Bus */}
                <div className="rounded-xl border border-[#26333F] bg-[#0B1119] p-4 space-y-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                    2. Sonda de Nível CAN-Bus
                  </span>
                  <strong className="text-white text-sm block font-sans">Viatura LD-42-89-AO</strong>
                  <ul className="text-slate-400 space-y-1 text-[11px]">
                    <li>Sensor: <strong className="text-white">Ultrassónico Depósito A</strong></li>
                    <li>Litros Admitidos: <strong className="text-emerald-400">+379,6 L</strong></li>
                    <li>Divergência Técnica: <strong className="text-emerald-400">-0,4 L (0,1%)</strong></li>
                    <li>Temperatura Combustível: <strong className="text-white">26.8 ºC</strong></li>
                    <li>Hora Injeção: <strong className="text-white">14:18 - 14:22</strong></li>
                  </ul>
                </div>

                {/* 3. Cartão Frota */}
                <div className="rounded-xl border border-[#26333F] bg-[#0B1119] p-4 space-y-2">
                  <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 text-[10px] font-bold">
                    3. Cartão Frota Sonangol
                  </span>
                  <strong className="text-white text-sm block font-sans">BAI Multicaixa Frota</strong>
                  <ul className="text-slate-400 space-y-1 text-[11px]">
                    <li>Nº Cartão: <strong className="text-white">6019-****-8821</strong></li>
                    <li>Débito Autorizado: <strong className="text-purple-300">133.000 Kz</strong></li>
                    <li>PIN Motorista: <strong className="text-white">Validado (António Silva)</strong></li>
                    <li>Autorização Bancária: <strong className="text-white">AUTH-789210</strong></li>
                    <li>Estado: <strong className="text-emerald-400">Liquidado</strong></li>
                  </ul>
                </div>
              </div>

              {/* Status Banner */}
              <div className="p-3.5 rounded-lg bg-emerald-950/30 border border-emerald-500/40 flex items-center justify-between font-mono">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  <span className="text-emerald-300 text-xs font-sans font-bold">
                    Conformidade Tripla Auditada: Desvio Zero de Combustível (Aprovado para Pagamento pelo Diretor Geral)
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  100% RECONCILIADO
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Add Fuel Record */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-[#26333F] bg-[#131C24] p-5 shadow-2xl space-y-4 font-sans text-xs">
            <div className="flex justify-between items-center border-b border-[#26333F] pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Fuel className="h-4 w-4 text-[#E2711D]" />
                Registo de Abastecimento com Cartão Frota
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddFuel} className="space-y-3">
              <div>
                <label className="text-slate-400 block mb-1">Viatura Abastecida:</label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#E2711D] focus:outline-none"
                  required
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.plate} ({v.model})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Posto / Localização / Rede:</label>
                <input
                  type="text"
                  value={stationName}
                  onChange={(e) => setStationName(e.target.value)}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#E2711D] focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Litros Injetados:</label>
                  <input
                    type="number"
                    step="0.1"
                    value={liters}
                    onChange={(e) => setLiters(Number(e.target.value))}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#E2711D] focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Preço / Litro (Kz):</label>
                  <input
                    type="number"
                    step="1"
                    value={costPerLiter}
                    onChange={(e) => setCostPerLiter(Number(e.target.value))}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#E2711D] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Odómetro no Momento (km):</label>
                <input
                  type="number"
                  value={odometer}
                  onChange={(e) => setOdometer(Number(e.target.value))}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#E2711D] focus:outline-none"
                  required
                />
              </div>

              <div className="rounded bg-[#0B1119] p-3 border border-[#26333F] flex justify-between font-mono">
                <span className="text-slate-400">Total a Pagar:</span>
                <strong className="text-white text-sm">{Math.round(liters * costPerLiter).toLocaleString('pt-AO')} Kz</strong>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 rounded border border-[#26333F] bg-[#182430] py-2 text-slate-300 font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="flex-1 rounded bg-[#E2711D] hover:bg-[#C86016] py-2 text-white font-bold transition shadow-lg"
                >
                  {adding ? 'A gravar...' : 'Registar Abastecimento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
