import React, { useState, useEffect } from 'react';
import {
  Calculator,
  CheckCircle,
  FileSpreadsheet,
  PlusCircle,
  TrendingUp,
  Truck,
  ArrowRight,
  Shield,
  Layers,
  Send,
  Users,
  Building2,
  Plus,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { TransportOrder } from '../../types';
import { billingService, FreightQuoteCalculation, PricingConfig } from '../../services/billingService';
import { orderService } from '../../services/orderService';
import { clientService, ClientCustomer } from '../../services/clientService';
import { ClientesManager } from './ClientesManager';

interface ComercialStationProps {
  orders: TransportOrder[];
  onRefresh: () => void;
  onNavigateModule: (id: string) => void;
  showToast: (msg: string) => void;
}

export const ComercialStation: React.FC<ComercialStationProps> = ({
  orders,
  onRefresh,
  onNavigateModule,
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<'simulador' | 'clientes'>('simulador');

  // Tarifa dinâmica sincronizada com o Copiloto IA
  const [pricingConfig, setPricingConfig] = useState<PricingConfig>(() => billingService.getPricingConfig());

  useEffect(() => {
    const unsub = billingService.subscribe(() => {
      setPricingConfig(billingService.getPricingConfig());
    });
    return unsub;
  }, []);

  // Simulator state
  const [distanceKm, setDistanceKm] = useState(580);
  const [cargoWeightTon, setCargoWeightTon] = useState(24.0);
  const [cargoType, setCargoType] = useState<'geral' | 'refrigerada' | 'perigosa' | 'expresso'>('geral');
  const [clientName, setClientName] = useState('Sonangol Distribuição S.A.');
  const [clientTaxId, setClientTaxId] = useState('5417088921');
  const [selectedClientId, setSelectedClientId] = useState<string>('cli-sonangol');
  const [originCity, setOriginCity] = useState('Luanda (Porto de Luanda)');
  const [destinationCity, setDestinationCity] = useState('Huambo (Zona Industrial)');
  const [cargoDescription, setCargoDescription] = useState('Equipamentos e Mercadorias Diversas');
  const [creating, setCreating] = useState(false);

  const registeredClients = clientService.getAll();

  const handleSelectRegisteredClient = (clientId: string) => {
    setSelectedClientId(clientId);
    if (clientId === 'custom') {
      return;
    }
    const found = registeredClients.find((c) => c.id === clientId);
    if (found) {
      setClientName(found.name);
      setClientTaxId(found.taxId);
      showToast(`Cliente "${found.name}" selecionado para cotação.`);
    }
  };

  const handleSelectClientForQuoteFromManager = (client: ClientCustomer) => {
    setClientName(client.name);
    setClientTaxId(client.taxId);
    setSelectedClientId(client.id);
    setActiveTab('simulador');
    showToast(`Cliente "${client.name}" selecionado. Preencha os dados da rota no simulador.`);
  };

  // Dynamic live quote calculation
  const quote: FreightQuoteCalculation = billingService.calculateFreight(
    distanceKm,
    cargoWeightTon,
    cargoType
  );

  const handleCreateOrder = async () => {
    setCreating(true);
    try {
      const order = await orderService.createOrder({
        clientName,
        clientTaxId,
        originCity,
        destinationCity,
        distanceKm,
        cargoDescription,
        cargoWeightTon,
        cargoType,
      });
      onRefresh();
      showToast(`Cotação criada com sucesso! Pro-forma emitida automaticamente no módulo Proforma.`);
    } catch (err: any) {
      showToast(`Erro ao gerar cotação: ${err.message}`);
    } finally {
      setCreating(false);
    }
  };

  const handleApproveOrder = async (orderId: string) => {
    try {
      await orderService.updateOrderStatus(orderId, 'pago');
      onRefresh();
      showToast(`Pedido ${orderId} aprovado comercialmente e transferido para a fila de Planeamento!`);
    } catch (err: any) {
      showToast(`Erro ao aprovar pedido: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Station Header */}
      <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#26333F] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#5B8FBF]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#5B8FBF]">
                Módulo 02 · Cluster Comercial
              </span>
            </div>
            <h2 className="text-lg font-bold text-white mt-1">Comercial — Cotações &amp; Gestão de Clientes</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Matriz de custeio por km, tabela de preços dinâmica, e cadastro centralizado de clientes de transporte rodoviário.
            </p>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={() => setActiveTab('simulador')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-sans font-bold text-xs transition cursor-pointer ${
              activeTab === 'simulador'
                ? 'bg-[#5B8FBF] text-white shadow-lg shadow-blue-900/30'
                : 'bg-[#182430] text-slate-400 hover:text-white hover:bg-[#26333F] border border-[#26333F]'
            }`}
          >
            <Calculator className="h-4 w-4" />
            <span>Simulador &amp; Esteira de Cotações</span>
            <span className="px-1.5 py-0.2 rounded bg-black/30 font-mono text-[10px]">
              {orders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('clientes')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-sans font-bold text-xs transition cursor-pointer ${
              activeTab === 'clientes'
                ? 'bg-[#5B8FBF] text-white shadow-lg shadow-blue-900/30'
                : 'bg-[#182430] text-slate-400 hover:text-white hover:bg-[#26333F] border border-[#26333F]'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Registo &amp; Gestão de Clientes</span>
            <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px]">
              {registeredClients.length} Clientes
            </span>
          </button>
        </div>

        {/* TAB 1: SIMULADOR & COTAÇÕES */}
        {activeTab === 'simulador' && (
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Inputs Section */}
            <div className="lg:col-span-7 space-y-4 font-sans text-xs">
              <div className="flex items-center justify-between border-b border-[#26333F] pb-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-[#5B8FBF]" />
                  Simulador de Custeio de Frete
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('clientes')}
                  className="text-xs text-[#5B8FBF] hover:underline flex items-center gap-1 cursor-pointer font-sans"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Gerir Clientes</span>
                </button>
              </div>

              {/* Selector de Cliente Registado */}
              <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-bold flex items-center gap-1.5 text-xs">
                    <Building2 className="h-4 w-4 text-[#5B8FBF]" />
                    <span>Selecionar Cliente Registado:</span>
                  </label>
                  <span className="text-[10px] text-emerald-400 font-mono">
                    ✓ NIF validado para Faturação AGT
                  </span>
                </div>

                <select
                  value={selectedClientId}
                  onChange={(e) => handleSelectRegisteredClient(e.target.value)}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                >
                  {registeredClients.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.code}] {c.name} — NIF: {c.taxId} ({c.province})
                    </option>
                  ))}
                  <option value="custom">-- Outro Cliente (Preenchimento Manual) --</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Nome / Razão Social do Cliente</label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">NIF / NIPC Angolano</label>
                  <input
                    type="text"
                    value={clientTaxId}
                    onChange={(e) => setClientTaxId(e.target.value)}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Origem</label>
                  <input
                    type="text"
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Destino</label>
                  <input
                    type="text"
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Distância (km)</label>
                  <input
                    type="number"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(Math.max(1, Number(e.target.value)))}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Peso Carga (Ton)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={cargoWeightTon}
                    onChange={(e) => setCargoWeightTon(Math.max(0.5, Number(e.target.value)))}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-400 block">Tipo de Carga</label>
                    <span className="text-[10px] text-amber-400 font-mono">
                      Base: {pricingConfig.baseRatePerKm.toLocaleString('pt-AO')} Kz/km
                    </span>
                  </div>
                  <select
                    value={cargoType}
                    onChange={(e) => setCargoType(e.target.value as any)}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                  >
                    <option value="geral">Geral ({pricingConfig.cargoMultipliers.geral}x)</option>
                    <option value="refrigerada">Refrigerada ({pricingConfig.cargoMultipliers.refrigerada}x)</option>
                    <option value="perigosa">Perigosa ADR ({pricingConfig.cargoMultipliers.perigosa}x)</option>
                    <option value="expresso">Expresso ({pricingConfig.cargoMultipliers.expresso}x)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Descrição das Mercadorias</label>
                <input
                  type="text"
                  value={cargoDescription}
                  onChange={(e) => setCargoDescription(e.target.value)}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                />
              </div>
            </div>

            {/* Pricing Calculation Breakdown */}
            <div className="lg:col-span-5 rounded-lg border border-[#26333F] bg-[#182430] p-4 flex flex-col justify-between">
              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center border-b border-[#26333F] pb-2">
                  <span className="font-bold text-white font-sans text-sm">Cotação Estimada</span>
                  <span className="rounded bg-[#5B8FBF]/20 text-[#5B8FBF] px-2 py-0.5 text-[10px] font-bold">
                    {quote.cargoTypeMultiplier}x Matriz
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">Frete Base ({distanceKm} km × {Math.round(quote.baseRatePerKm).toLocaleString('pt-AO')} Kz/km):</span>
                  <strong className="text-white">{Math.round(quote.freightBaseValue).toLocaleString('pt-AO')} Kz</strong>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">Sobretaxa Combustível (Diesel Index):</span>
                  <strong className="text-white">{Math.round(quote.fuelSurcharge).toLocaleString('pt-AO')} Kz</strong>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">Estimativa Portagens / Taxas de Trânsito:</span>
                  <strong className="text-white">{Math.round(quote.tollEstimate).toLocaleString('pt-AO')} Kz</strong>
                </div>

                <div className="border-t border-[#26333F] pt-2 flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-200">Total Proposto:</span>
                  <strong className="text-lg font-bold text-[#5B8FBF]">{Math.round(quote.subtotal).toLocaleString('pt-AO')} Kz</strong>
                </div>

                <div className="rounded bg-[#0B1119] p-3 border border-[#26333F] space-y-1.5 text-[11px]">
                  <div className="flex justify-between items-center text-slate-400 font-mono text-[10px] pb-1 border-b border-[#1E2633]">
                    <span>Benchmark Operacional Real (DANANA):</span>
                    <span className="text-amber-400 font-bold">622 Kz / Km</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Custo de Caixa da Rota ({distanceKm} km × 622):</span>
                    <span className="text-slate-200 font-bold">{Math.round(distanceKm * 622).toLocaleString('pt-AO')} Kz</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Previsão Retenção 6,5% na Fonte:</span>
                    <span className="text-amber-400 font-mono">-{Math.round(quote.subtotal * 0.065).toLocaleString('pt-AO')} Kz</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Caixa Líquido Previsto (a 60 dias):</span>
                    <span className="text-sky-300 font-bold font-mono">{Math.round(quote.subtotal * 0.935).toLocaleString('pt-AO')} Kz</span>
                  </div>

                  <div className="flex justify-between pt-1 border-t border-[#1E2633]">
                    <span className="text-slate-300 font-semibold">Margem Operacional de Caixa:</span>
                    <span className={`font-bold font-mono ${
                      quote.subtotal < distanceKm * 622
                        ? 'text-rose-400'
                        : quote.subtotal - distanceKm * 622 < quote.subtotal * 0.15
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}>
                      {Math.round(quote.subtotal - distanceKm * 622).toLocaleString('pt-AO')} Kz ({Math.round(((quote.subtotal - distanceKm * 622) / (quote.subtotal || 1)) * 100)}%)
                    </span>
                  </div>

                  {/* Alerta Visual de Viabilidade */}
                  <div className="pt-1.5">
                    {quote.subtotal < distanceKm * 622 ? (
                      <div className="p-1.5 rounded bg-rose-950/60 border border-rose-500/50 text-rose-300 text-[10px] flex items-center gap-1 font-sans">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                        <span><strong>Prejuízo Operacional:</strong> Cotação abaixo do CPK de caixa (622 Kz/km). Ajuste a tarifa base.</span>
                      </div>
                    ) : quote.subtotal - distanceKm * 622 < quote.subtotal * 0.15 ? (
                      <div className="p-1.5 rounded bg-amber-950/60 border border-amber-500/50 text-amber-300 text-[10px] flex items-center gap-1 font-sans">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span><strong>Margem Estreita (&lt;15%):</strong> Alto risco perante atrasos no prazo de recebimento.</span>
                      </div>
                    ) : (
                      <div className="p-1.5 rounded bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-[10px] flex items-center gap-1 font-sans">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span><strong>Viabilidade Confirmada:</strong> Cobre o custo de caixa e a reserva cambial da frota.</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={handleCreateOrder}
                disabled={creating}
                className="mt-4 w-full rounded-lg bg-[#5B8FBF] hover:bg-[#4A7CA9] py-2.5 font-bold text-white text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{creating ? 'A gerar...' : 'Criar Cotação & Enviar para Proforma'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TAB 2: GESTÃO & REGISTO DE CLIENTES */}
      {activeTab === 'clientes' && (
        <ClientesManager
          onSelectClientForQuote={handleSelectClientForQuoteFromManager}
          showToast={showToast}
        />
      )}

      {/* Orders Management Table (Shown on simulator tab) */}
      {activeTab === 'simulador' && (
        <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-[#26333F] pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-[#5B8FBF]" />
              Esteira Comercial — Pedidos Registados no Sistema
            </h3>
            <span className="text-xs text-slate-400 font-mono">Total: {orders.length} pedidos</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#26333F] text-slate-400 bg-[#182430]">
                  <th className="p-3">Código</th>
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Rota</th>
                  <th className="p-3">Carga</th>
                  <th className="p-3">Valor Total</th>
                  <th className="p-3">Margem</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3 text-right">Ação Comercial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26333F]">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#182430]/60 transition">
                    <td className="p-3 font-bold text-white">{ord.trackingCode}</td>
                    <td className="p-3 font-sans font-medium text-slate-200">{ord.clientName}</td>
                    <td className="p-3 text-slate-300">
                      {ord.originCity.split(' ')[0]} → {ord.destinationCity.split(' ')[0]} ({ord.distanceKm} km)
                    </td>
                    <td className="p-3">
                      <span className="capitalize">{ord.cargoType}</span> ({ord.cargoWeightTon}t)
                    </td>
                    <td className="p-3 font-bold text-[#5B8FBF]">{Math.round(ord.totalAmount).toLocaleString('pt-AO')} Kz</td>
                    <td className="p-3 text-purple-300 font-bold">{ord.estimatedMarginPercent}%</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ord.status === 'entregue'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : ord.status === 'em_transito'
                            ? 'bg-sky-500/20 text-sky-400'
                            : ord.status === 'pago'
                            ? 'bg-purple-500/20 text-purple-300'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {ord.status === 'cotacao' || ord.status === 'proforma_emitida' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleApproveOrder(ord.id)}
                            className="rounded bg-emerald-500 hover:bg-emerald-400 px-2.5 py-1 text-[11px] font-bold text-slate-950 transition cursor-pointer shadow-sm flex items-center gap-1"
                            title="Aprovar comercialmente e enviar imediatamente para a fila do Planeamento Operacional"
                          >
                            <CheckCircle className="h-3 w-3" />
                            <span>Aprovar p/ Operações</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigateModule('proforma')}
                            className="rounded bg-[#5B8FBF]/20 border border-[#5B8FBF]/40 hover:bg-[#5B8FBF]/30 px-2 py-1 text-[11px] font-bold text-[#5B8FBF] transition cursor-pointer"
                            title="Ver Fatura Pro-forma"
                          >
                            Proforma →
                          </button>
                        </div>
                      ) : ord.status === 'pago' ? (
                        <div className="flex items-center justify-end gap-1.5 text-purple-300 font-bold text-[11px]">
                          <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-500/30">
                            ✓ Na Fila de Operações
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5 text-emerald-400 font-bold text-[11px]">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/30">
                            {ord.status === 'em_transito' ? '🚚 Em Transporte' : '✓ Concluído'}
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

