import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Truck,
  ShieldCheck,
  Fuel,
  Wrench,
  DollarSign,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Layers,
  CreditCard,
  FileText,
  ShieldAlert,
  Scan,
  Users,
  Calendar,
  ChevronRight,
  ArrowUpRight,
  AlertTriangle,
  TrendingDown,
  Clock,
  Activity,
} from 'lucide-react';
import { Driver, FuelRecord, IncidentRecord, Invoice, MaintenanceRecord, TransportOrder, Vehicle } from '../../types';

interface DashboardStationProps {
  orders: TransportOrder[];
  invoices: Invoice[];
  vehicles: Vehicle[];
  drivers: Driver[];
  maintenances: MaintenanceRecord[];
  fuelRecords: FuelRecord[];
  incidents: IncidentRecord[];
  onRefresh: () => void;
  onNavigateModule: (id: string) => void;
  showToast: (msg: string) => void;
}

export const DashboardStation: React.FC<DashboardStationProps> = ({
  orders,
  invoices,
  vehicles,
  drivers,
  maintenances,
  fuelRecords,
  incidents,
  onRefresh,
  onNavigateModule,
  showToast,
}) => {
  // Real dynamic mathematical calculations
  const totalBilled = invoices.reduce((acc, i) => acc + i.total, 0);
  const totalPaid = invoices.filter((i) => i.status === 'PAGO' || i.status === 'CONCILIADO').reduce((acc, i) => acc + i.total, 0);
  const totalPending = totalBilled - totalPaid;

  const fleetInRoute = vehicles.filter((v) => v.status === 'em_rota').length;
  const fleetOccupancyRate = vehicles.length > 0 ? Math.round((fleetInRoute / vehicles.length) * 100) : 0;

  const totalFuelCost = fuelRecords.reduce((acc, f) => acc + f.totalCost, 0);
  const totalFuelLiters = fuelRecords.reduce((acc, f) => acc + f.liters, 0);

  const maintenanceCost = maintenances.reduce((acc, m) => acc + (m.actualCost || m.estimatedCost), 0);

  const avgDriverScore =
    drivers.length > 0
      ? Math.round(drivers.reduce((acc, d) => acc + d.safetyScore, 0) / drivers.length)
      : 100;

  const activeIncidentsCount = incidents.filter((i) => i.status !== 'RESOLVIDO').length;

  return (
    <div className="space-y-6">
      {/* Station Header */}
      <div className="rounded-xl border border-[#222731] bg-[#12151B] p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1E232B] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                Torre de Controlo Geral
              </span>
            </div>
            <h2 className="text-lg font-bold text-white mt-1">Dashboard Executivo — Panorama Corporativo</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Consolidação analítica de frotas, finanças, oficinas e operações em tempo real.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigateModule('director-ai')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold transition cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Gabinete de IA</span>
            </button>
          </div>
        </div>

        {/* 6 Vital Executive KPIs */}
        <div className="mt-5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-center">
          {/* KPI 1 */}
          <div className="rounded-lg border border-[#222731] bg-[#151820] p-4 flex flex-col justify-between hover:border-[#2E3543] transition">
            <div className="flex items-center justify-center gap-1.5 text-slate-400 text-[10.5px] uppercase tracking-wider">
              <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
              <span>Faturação Total</span>
            </div>
            <div className="my-2 text-xl font-bold text-white tracking-tight">{Math.round(totalBilled).toLocaleString('pt-AO')} Kz</div>
            <span className="text-[10px] text-emerald-400 font-bold">{Math.round(totalPaid).toLocaleString('pt-AO')} Kz Cobrado</span>
          </div>

          {/* KPI 2 */}
          <div className="rounded-lg border border-[#222731] bg-[#151820] p-4 flex flex-col justify-between hover:border-[#2E3543] transition">
            <div className="flex items-center justify-center gap-1.5 text-slate-400 text-[10.5px] uppercase tracking-wider">
              <Truck className="h-3.5 w-3.5 text-amber-400" />
              <span>Ocupação Frota</span>
            </div>
            <div className="my-2 text-xl font-bold text-white tracking-tight">{fleetOccupancyRate}%</div>
            <span className="text-[10px] text-amber-400 font-semibold">{fleetInRoute} de {vehicles.length} em rota</span>
          </div>

          {/* KPI 3 */}
          <div className="rounded-lg border border-[#222731] bg-[#151820] p-4 flex flex-col justify-between hover:border-[#2E3543] transition">
            <div className="flex items-center justify-center gap-1.5 text-slate-400 text-[10.5px] uppercase tracking-wider">
              <Fuel className="h-3.5 w-3.5 text-amber-400" />
              <span>Combustível</span>
            </div>
            <div className="my-2 text-xl font-bold text-white tracking-tight">{Math.round(totalFuelCost).toLocaleString('pt-AO')} Kz</div>
            <span className="text-[10px] text-slate-400">{totalFuelLiters} L consumidos</span>
          </div>

          {/* KPI 4 */}
          <div className="rounded-lg border border-[#222731] bg-[#151820] p-4 flex flex-col justify-between hover:border-[#2E3543] transition">
            <div className="flex items-center justify-center gap-1.5 text-slate-400 text-[10.5px] uppercase tracking-wider">
              <Wrench className="h-3.5 w-3.5 text-orange-400" />
              <span>Custo Oficina</span>
            </div>
            <div className="my-2 text-xl font-bold text-white tracking-tight">{Math.round(maintenanceCost).toLocaleString('pt-AO')} Kz</div>
            <span className="text-[10px] text-orange-400">{maintenances.length} OS registadas</span>
          </div>

          {/* KPI 5 */}
          <div className="rounded-lg border border-[#222731] bg-[#151820] p-4 flex flex-col justify-between hover:border-[#2E3543] transition">
            <div className="flex items-center justify-center gap-1.5 text-slate-400 text-[10.5px] uppercase tracking-wider">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Score Segurança</span>
            </div>
            <div className="my-2 text-xl font-bold text-emerald-300 tracking-tight">{avgDriverScore}/100</div>
            <span className="text-[10px] text-slate-400">Frota {drivers.length} motoristas</span>
          </div>

          {/* KPI 6 */}
          <div className="rounded-lg border border-[#222731] bg-[#151820] p-4 flex flex-col justify-between hover:border-[#2E3543] transition">
            <div className="flex items-center justify-center gap-1.5 text-slate-400 text-[10.5px] uppercase tracking-wider">
              <AlertCircle className="h-3.5 w-3.5 text-rose-400" />
              <span>Crises Ativas</span>
            </div>
            <div className="my-2 text-xl font-bold text-rose-400 tracking-tight">{activeIncidentsCount}</div>
            <span className="text-[10px] text-rose-300">Aguardando Resolução</span>
          </div>
        </div>

        {/* Resumo Sintético de Saúde dos Departamentos */}
        <div className="mt-6 pt-5 border-t border-[#1E232B]">
          <div className="flex items-center justify-between mb-3">
            <span className="font-bold text-slate-300 uppercase tracking-wider text-[11px] font-mono">
              Status Operacional dos Polos
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              Clique para acesso direto
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 font-sans text-xs">
            {/* Dept 1 */}
            <div
              onClick={() => onNavigateModule('comercial')}
              className="rounded-lg border border-[#222731] bg-[#151820] p-3.5 cursor-pointer hover:border-amber-500/50 hover:bg-[#181C25] transition space-y-1.5"
            >
              <div className="flex justify-between items-center">
                <strong className="text-white text-xs">Comercial</strong>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </div>
              <p className="text-slate-400 text-[11px]">
                {orders.length} pedidos e cotações ativas
              </p>
            </div>

            {/* Dept 2 */}
            <div
              onClick={() => onNavigateModule('planeamento')}
              className="rounded-lg border border-[#222731] bg-[#151820] p-3.5 cursor-pointer hover:border-amber-500/50 hover:bg-[#181C25] transition space-y-1.5"
            >
              <div className="flex justify-between items-center">
                <strong className="text-white text-xs">Operações / Rotas</strong>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </div>
              <p className="text-slate-400 text-[11px]">
                {orders.filter((o) => o.status === 'em_transito').length} viagens ativas com GPS
              </p>
            </div>

            {/* Dept 3 */}
            <div
              onClick={() => onNavigateModule('frota')}
              className="rounded-lg border border-[#222731] bg-[#151820] p-3.5 cursor-pointer hover:border-amber-500/50 hover:bg-[#181C25] transition space-y-1.5"
            >
              <div className="flex justify-between items-center">
                <strong className="text-white text-xs">Frota &amp; Oficina</strong>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </div>
              <p className="text-slate-400 text-[11px]">
                {vehicles.length} viaturas, {maintenances.filter((m) => m.status !== 'CONCLUIDA').length} em oficina
              </p>
            </div>

            {/* Dept 4 */}
            <div
              onClick={() => onNavigateModule('motoristas')}
              className="rounded-lg border border-[#222731] bg-[#151820] p-3.5 cursor-pointer hover:border-amber-500/50 hover:bg-[#181C25] transition space-y-1.5"
            >
              <div className="flex justify-between items-center">
                <strong className="text-white text-xs">Motoristas / RH</strong>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </div>
              <p className="text-slate-400 text-[11px]">
                {drivers.length} motoristas registados
              </p>
            </div>

            {/* Dept 5 */}
            <div
              onClick={() => onNavigateModule('core')}
              className="rounded-lg border border-[#222731] bg-[#151820] p-3.5 cursor-pointer hover:border-amber-500/50 hover:bg-[#181C25] transition space-y-1.5"
            >
              <div className="flex justify-between items-center">
                <strong className="text-white text-xs">Alçadas &amp; Despacho</strong>
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              </div>
              <p className="text-slate-400 text-[11px]">
                Aprovações &gt; 200.000 Kz
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* COCKPIT EXECUTIVO DE LIQUIDEZ & PROJEÇÃO DE TESOURARIA (MODELO DANANA TRANSPORTES) */}
      <div className="rounded-xl border border-sky-500/30 bg-[#121620] p-5 shadow-lg space-y-4 font-mono text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1E2533] pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-400 font-bold text-[10px] border border-sky-500/30">
                Radar de Capital de Giro &amp; Liquidez
              </span>
              <span className="text-[10px] text-slate-400">
                Simulação Estocástica de Fluxo de Caixa (Ciclo 12 Meses)
              </span>
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mt-1 font-sans">
              <Activity className="h-4 w-4 text-sky-400" />
              <span>Curva de Financiamento de Tesouraria &amp; Exposição ao Prazo do Cliente (DSO 60 Dias)</span>
            </h3>
          </div>

          <button
            onClick={() => onNavigateModule('proforma:iva_caixa')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#182230] hover:bg-[#202E42] border border-sky-500/30 text-sky-300 text-xs font-bold transition cursor-pointer"
          >
            <span>Ver IVA de Caixa &amp; Retenções</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 3 Métricas Críticas de Caixa */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-sans">
          <div className="rounded-lg bg-rose-950/30 border border-rose-500/40 p-4 space-y-1">
            <span className="text-rose-300 text-xs font-bold flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-rose-400" />
              <span>Pico de Necessidade de Financiamento</span>
            </span>
            <div className="text-2xl font-bold font-mono text-rose-400">-31.278.267 Kz</div>
            <span className="text-[11px] text-rose-300 font-mono">Défice acumulado no Mês 2 (~34.259 USD)</span>
          </div>

          <div className="rounded-lg bg-[#17202C] border border-[#263546] p-4 space-y-1">
            <span className="text-slate-400 text-xs flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-amber-400" />
              <span>Custo Mensal do Financiamento (Taxa BNA 14,75%)</span>
            </span>
            <div className="text-2xl font-bold font-mono text-amber-400">~384.425 Kz / mês</div>
            <span className="text-[11px] text-slate-400 font-mono">Juros sobre o capital de giro imobilizado</span>
          </div>

          <div className="rounded-lg bg-emerald-950/30 border border-emerald-500/30 p-4 space-y-1">
            <span className="text-emerald-300 text-xs font-bold flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              <span>Excedente em Regime Estacionário</span>
            </span>
            <div className="text-2xl font-bold font-mono text-emerald-400">+7.895.667 Kz / mês</div>
            <span className="text-[11px] text-emerald-300 font-mono">Geração livre de caixa operacional pós-Mês 3</span>
          </div>
        </div>

        {/* Linha do Tempo Visual do Fluxo de Caixa (Mês 1 a 6) */}
        <div className="rounded-xl border border-[#1E2533] bg-[#0E131B] p-4 space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-300 font-bold uppercase tracking-wider">Evolução do Saldo de Caixa Acumulado (Transição do Buraco ao Lucro):</span>
            <span className="text-[10.5px] text-slate-400 font-mono">Regime de Recebimento a 60 Dias</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs font-mono">
            <div className="rounded-lg p-2.5 bg-rose-950/40 border border-rose-500/30 space-y-1">
              <span className="text-[10px] text-slate-400 block">Mês 1</span>
              <strong className="text-rose-400 block text-[11px]">-14.544.333 Kz</strong>
              <span className="text-[9px] text-rose-300 block">Desembolso Inicial</span>
            </div>

            <div className="rounded-lg p-2.5 bg-rose-950/60 border border-rose-500/60 space-y-1 ring-1 ring-rose-500/50">
              <span className="text-[10px] text-amber-300 font-bold block">Mês 2 (Pico)</span>
              <strong className="text-rose-400 font-extrabold block text-[11px]">-31.278.267 Kz</strong>
              <span className="text-[9px] text-rose-300 font-bold block">Ponto de Maior Tensão</span>
            </div>

            <div className="rounded-lg p-2.5 bg-[#17202C] border border-[#263546] space-y-1">
              <span className="text-[10px] text-slate-400 block">Mês 3 (Inflexão)</span>
              <strong className="text-teal-400 block text-[11px]">-23.382.600 Kz</strong>
              <span className="text-[9px] text-emerald-400 block">+1.ª Fatura Recebida</span>
            </div>

            <div className="rounded-lg p-2.5 bg-[#17202C] border border-[#263546] space-y-1">
              <span className="text-[10px] text-slate-400 block">Mês 4</span>
              <strong className="text-slate-200 block text-[11px]">-15.486.933 Kz</strong>
              <span className="text-[9px] text-emerald-400 block">Recuperação Gradual</span>
            </div>

            <div className="rounded-lg p-2.5 bg-[#17202C] border border-[#263546] space-y-1">
              <span className="text-[10px] text-slate-400 block">Mês 5</span>
              <strong className="text-slate-200 block text-[11px]">-7.591.267 Kz</strong>
              <span className="text-[9px] text-emerald-400 block">Aproximação de Zero</span>
            </div>

            <div className="rounded-lg p-2.5 bg-emerald-950/40 border border-emerald-500/40 space-y-1">
              <span className="text-[10px] text-emerald-400 font-bold block">Mês 6 (Breakeven)</span>
              <strong className="text-emerald-400 font-bold block text-[11px]">+304.400 Kz</strong>
              <span className="text-[9px] text-emerald-300 block">Caixa Positivo</span>
            </div>
          </div>

          <div className="pt-2 text-[11px] text-slate-300 font-sans space-y-1 leading-relaxed">
            <span className="font-bold text-amber-400">Recomendações Executivas de Blindagem de Caixa (NEXXUS Governance):</span>
            <ul className="list-disc pl-5 space-y-0.5 text-slate-400">
              <li><strong>Adesão ao Regime de IVA de Caixa (Art.º 14.º CIVA):</strong> Reduz a necessidade de capital nos primeiros 60 dias em <strong>4.379.200 Kz</strong>.</li>
              <li><strong>Compensação de Retenções na Fonte (6,5%):</strong> Reivindicar os <strong>9.508.387 Kz</strong> de retenção excedente contra tributos aduaneiros de peças.</li>
              <li><strong>Condição de Pagamento em Novos Contratos:</strong> Negociar adiantamento de 30% na confirmação de frete para cobrir 100% do gasóleo da viagem.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
