import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Ban,
  Building2,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Briefcase,
  FileText,
  DollarSign,
  ArrowRight,
  ShieldCheck,
  Filter,
} from 'lucide-react';
import { clientService, ClientCustomer } from '../../services/clientService';

interface ClientesManagerProps {
  onSelectClientForQuote?: (client: ClientCustomer) => void;
  showToast: (msg: string) => void;
}

const SEGMENT_LABELS: Record<ClientCustomer['segment'], { label: string; color: string }> = {
  PETROLEO_GAS: { label: 'Petróleo & Gás', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  GRANDE_DISTRIBUICAO: { label: 'Grande Distribuição', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  BEBIDAS_ALIMENTAR: { label: 'Indústria & Bebidas', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  CONSTRUCAO_MINAS: { label: 'Construção & Mineração', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
  TELECOMUNICACOES: { label: 'Telecomunicações', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  AGROINDUSTRIA: { label: 'Agroindústria', color: 'bg-lime-500/20 text-lime-300 border-lime-500/30' },
  GERAL: { label: 'Comércio Geral', color: 'bg-slate-500/20 text-slate-300 border-slate-500/30' },
};

const PROVINCES_ANGOLA = [
  'Luanda',
  'Benguela',
  'Huambo',
  'Huíla',
  'Cabinda',
  'Cuanza Sul',
  'Cuanza Norte',
  'Uíge',
  'Zaire',
  'Malanje',
  'Lunda Norte',
  'Lunda Sul',
  'Moxico',
  'Bié',
  'Namibe',
  'Cunene',
  'Cuando Cubango',
  'Bengo',
];

export const ClientesManager: React.FC<ClientesManagerProps> = ({
  onSelectClientForQuote,
  showToast,
}) => {
  const [clients, setClients] = useState<ClientCustomer[]>(() => clientService.getAll());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ativo' | 'bloqueado' | 'inativo'>('ALL');
  const [segmentFilter, setSegmentFilter] = useState<string>('ALL');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientCustomer | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    tradeName: '',
    taxId: '',
    email: '',
    phone: '',
    province: 'Luanda',
    address: '',
    contactPerson: '',
    contactPersonPhone: '',
    segment: 'GRANDE_DISTRIBUICAO' as ClientCustomer['segment'],
    creditLimitAoa: 25000000,
    paymentTermsDays: 30,
    status: 'ativo' as ClientCustomer['status'],
    notes: '',
  });

  const [saving, setSaving] = useState(false);

  const refreshClients = () => {
    setClients(clientService.getAll());
  };

  useEffect(() => {
    refreshClients();
  }, []);

  // Filtered clients
  const filteredClients = clients.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      (c.tradeName && c.tradeName.toLowerCase().includes(q)) ||
      c.taxId.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.province.toLowerCase().includes(q) ||
      c.contactPerson.toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const matchesSegment = segmentFilter === 'ALL' || c.segment === segmentFilter;

    return matchesSearch && matchesStatus && matchesSegment;
  });

  // KPI calculations
  const totalClients = clients.length;
  const activeClients = clients.filter((c) => c.status === 'ativo').length;
  const totalCreditLimit = clients.reduce((acc, c) => acc + (c.creditLimitAoa || 0), 0);
  const avgTerms = Math.round(
    clients.reduce((acc, c) => acc + (c.paymentTermsDays || 0), 0) / (clients.length || 1)
  );

  const handleOpenCreate = () => {
    const nextCode = clientService.suggestNextCode();
    setFormData({
      code: nextCode,
      name: '',
      tradeName: '',
      taxId: '',
      email: '',
      phone: '+244 9',
      province: 'Luanda',
      address: '',
      contactPerson: '',
      contactPersonPhone: '+244 9',
      segment: 'GRANDE_DISTRIBUICAO',
      creditLimitAoa: 25000000,
      paymentTermsDays: 30,
      status: 'ativo',
      notes: '',
    });
    setShowCreateModal(true);
  };

  const handleOpenEdit = (client: ClientCustomer) => {
    setEditingClient(client);
    setFormData({
      code: client.code,
      name: client.name,
      tradeName: client.tradeName || client.name,
      taxId: client.taxId,
      email: client.email,
      phone: client.phone,
      province: client.province,
      address: client.address,
      contactPerson: client.contactPerson,
      contactPersonPhone: client.contactPersonPhone || client.phone,
      segment: client.segment,
      creditLimitAoa: client.creditLimitAoa,
      paymentTermsDays: client.paymentTermsDays,
      status: client.status,
      notes: client.notes || '',
    });
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.taxId.trim()) {
      showToast('Por favor preencha o Nome da Empresa e o NIF.');
      return;
    }

    setSaving(true);
    try {
      if (editingClient) {
        // Atualizar cliente existente
        await clientService.updateClient(editingClient.id, {
          name: formData.name,
          tradeName: formData.tradeName,
          taxId: formData.taxId,
          email: formData.email,
          phone: formData.phone,
          province: formData.province,
          address: formData.address,
          contactPerson: formData.contactPerson,
          contactPersonPhone: formData.contactPersonPhone,
          segment: formData.segment,
          creditLimitAoa: Number(formData.creditLimitAoa),
          paymentTermsDays: Number(formData.paymentTermsDays),
          status: formData.status,
          notes: formData.notes,
        });
        showToast(`Cliente "${formData.name}" atualizado com sucesso!`);
        setEditingClient(null);
      } else {
        // Criar novo cliente
        await clientService.createClient({
          code: formData.code,
          name: formData.name,
          tradeName: formData.tradeName,
          taxId: formData.taxId,
          email: formData.email,
          phone: formData.phone,
          province: formData.province,
          address: formData.address,
          contactPerson: formData.contactPerson,
          contactPersonPhone: formData.contactPersonPhone,
          segment: formData.segment,
          creditLimitAoa: Number(formData.creditLimitAoa),
          paymentTermsDays: Number(formData.paymentTermsDays),
          status: formData.status,
          notes: formData.notes,
        });
        showToast(`Cliente "${formData.name}" registado com sucesso no sistema!`);
        setShowCreateModal(false);
      }
      refreshClients();
    } catch (err: any) {
      showToast(`Erro ao guardar cliente: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (client: ClientCustomer) => {
    try {
      const updated = await clientService.toggleStatus(client.id);
      refreshClients();
      showToast(
        `Estado do cliente "${client.name}" alterado para ${updated.status.toUpperCase()}.`
      );
    } catch (err: any) {
      showToast(`Erro ao alterar estado: ${err.message}`);
    }
  };

  const handleDeleteClient = async (client: ClientCustomer) => {
    if (confirm(`Tem a certeza que pretende remover o registo de "${client.name}"?`)) {
      await clientService.deleteClient(client.id);
      refreshClients();
      showToast(`Cliente "${client.name}" removido.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
              Total de Clientes
            </span>
            <strong className="text-2xl font-bold text-white font-mono mt-1 block">
              {totalClients}
            </strong>
            <span className="text-[10px] text-emerald-400 font-mono">
              {activeClients} Ativos em Operação
            </span>
          </div>
          <div className="h-11 w-11 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-[#5B8FBF]">
            <Building2 className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
              Limite de Crédito Concedido
            </span>
            <strong className="text-lg font-bold text-emerald-400 font-mono mt-1 block truncate">
              {Math.round(totalCreditLimit).toLocaleString('pt-AO')} Kz
            </strong>
            <span className="text-[10px] text-slate-400 font-mono">
              Carteira Homologada Angola
            </span>
          </div>
          <div className="h-11 w-11 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CreditCard className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
              Prazo Médio de Cobrança
            </span>
            <strong className="text-2xl font-bold text-amber-400 font-mono mt-1 block">
              {avgTerms} dias
            </strong>
            <span className="text-[10px] text-slate-400 font-mono">
              Condições de Liquidação
            </span>
          </div>
          <div className="h-11 w-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
              Conformidade Tributária AGT
            </span>
            <strong className="text-2xl font-bold text-sky-400 font-mono mt-1 block">
              100% NIF
            </strong>
            <span className="text-[10px] text-emerald-400 font-mono">
              Validados para Faturação
            </span>
          </div>
          <div className="h-11 w-11 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-5 shadow-xl space-y-4">
        {/* Controls Bar: Search, Filters & New Client Button */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#26333F] pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-[#5B8FBF]" />
              Carteira &amp; Gestão Central de Clientes
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-sans">
              Consulte, registe e edite dados cadastrais, NIF, limites de crédito e interlocutores dos clientes de transporte rodoviário.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#5B8FBF] to-[#4A7CA9] hover:from-[#4A7CA9] hover:to-[#396B98] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-900/30 transition cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Registar Novo Cliente</span>
            </button>
          </div>
        </div>

        {/* Filter and Search Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 font-sans text-xs">
          <div className="md:col-span-5 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar por Nome, Marca, NIF, Código, Cidade ou Responsável..."
              className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] pl-9 pr-3 py-2 text-white font-mono placeholder:text-slate-500 focus:border-[#5B8FBF] focus:outline-none"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value)}
              className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-slate-300 font-mono focus:border-[#5B8FBF] focus:outline-none"
            >
              <option value="ALL">Todos os Segmentos</option>
              <option value="PETROLEO_GAS">Petróleo &amp; Gás</option>
              <option value="GRANDE_DISTRIBUICAO">Grande Distribuição</option>
              <option value="BEBIDAS_ALIMENTAR">Indústria &amp; Bebidas</option>
              <option value="CONSTRUCAO_MINAS">Construção &amp; Mineração</option>
              <option value="TELECOMUNICACOES">Telecomunicações</option>
              <option value="AGROINDUSTRIA">Agroindústria</option>
              <option value="GERAL">Comércio Geral</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-1.5 bg-[#0B1119] p-1 rounded-lg border border-[#26333F]">
            {(['ALL', 'ativo', 'bloqueado'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`flex-1 py-1 px-2 rounded text-[11px] font-mono font-bold transition cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#5B8FBF] text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {st === 'ALL' ? 'Todos' : st === 'ativo' ? 'Ativos' : 'Bloqueados'}
              </button>
            ))}
          </div>
        </div>

        {/* Clients Table */}
        <div className="overflow-x-auto rounded-lg border border-[#26333F]">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#26333F] text-slate-400 bg-[#182430]">
                <th className="p-3">Código</th>
                <th className="p-3">Empresa / Razão Social</th>
                <th className="p-3">NIF / NIPC</th>
                <th className="p-3">Localização &amp; Província</th>
                <th className="p-3">Pessoa de Contacto</th>
                <th className="p-3">Segmento</th>
                <th className="p-3">Condições Comerciais</th>
                <th className="p-3">Estado</th>
                <th className="p-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26333F] bg-[#111827]">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 font-sans">
                    Nenhum cliente encontrado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => {
                  const seg = SEGMENT_LABELS[client.segment] || SEGMENT_LABELS.GERAL;
                  const isBlocked = client.status === 'bloqueado';

                  return (
                    <tr
                      key={client.id}
                      className="hover:bg-[#182430]/70 transition-colors group"
                    >
                      <td className="p-3 font-bold text-sky-400 whitespace-nowrap">
                        {client.code}
                      </td>

                      <td className="p-3">
                        <div className="font-sans font-bold text-white group-hover:text-sky-300 transition">
                          {client.name}
                        </div>
                        {client.tradeName && client.tradeName !== client.name && (
                          <div className="text-[11px] text-slate-400 font-sans">
                            {client.tradeName}
                          </div>
                        )}
                      </td>

                      <td className="p-3 font-mono font-bold text-slate-200 whitespace-nowrap">
                        {client.taxId}
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-slate-300 font-sans font-medium">
                          <MapPin className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                          <span>{client.province}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-sans truncate max-w-[180px]">
                          {client.address}
                        </div>
                      </td>

                      <td className="p-3">
                        <div className="font-sans text-slate-200 font-medium">
                          {client.contactPerson}
                        </div>
                        <div className="flex items-center gap-2 text-[10.5px] text-slate-400 mt-0.5">
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3 text-slate-500" />
                            {client.phone}
                          </span>
                        </div>
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-sans font-bold border ${seg.color}`}
                        >
                          {seg.label}
                        </span>
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        <div className="font-bold text-emerald-400">
                          {Math.round(client.creditLimitAoa).toLocaleString('pt-AO')} Kz
                        </div>
                        <div className="text-[10px] text-slate-400 font-sans">
                          {client.paymentTermsDays === 0
                            ? 'Pronto Pagamento'
                            : `Prazo: ${client.paymentTermsDays} dias`}
                        </div>
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        <button
                          onClick={() => handleToggleStatus(client)}
                          title="Clique para alternar estado"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold font-sans transition cursor-pointer ${
                            client.status === 'ativo'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
                              : 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                          }`}
                        >
                          {client.status === 'ativo' ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Ativo</span>
                            </>
                          ) : (
                            <>
                              <Ban className="h-3 w-3" />
                              <span>Bloqueado</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="p-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Botão de Cotação Rápida */}
                          {onSelectClientForQuote && !isBlocked && (
                            <button
                              onClick={() => onSelectClientForQuote(client)}
                              title="Criar nova cotação para este cliente"
                              className="px-2.5 py-1 rounded bg-[#5B8FBF]/20 border border-[#5B8FBF]/40 hover:bg-[#5B8FBF]/30 text-[#5B8FBF] text-[11px] font-sans font-bold transition cursor-pointer flex items-center gap-1"
                            >
                              <span>Cotar</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}

                          {/* Botão de Editar */}
                          <button
                            onClick={() => handleOpenEdit(client)}
                            title="Editar informações do cliente"
                            className="p-1.5 rounded bg-[#182430] hover:bg-[#26333F] border border-[#26333F] text-slate-300 hover:text-white transition cursor-pointer"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>

                          {/* Botão de Eliminar */}
                          <button
                            onClick={() => handleDeleteClient(client)}
                            title="Remover cliente"
                            className="p-1.5 rounded bg-red-950/20 hover:bg-red-900/40 border border-red-800/40 text-red-400 hover:text-red-300 transition cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: REGISTAR / EDITAR CLIENTE */}
      {(showCreateModal || editingClient) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl border border-[#26333F] bg-[#111827] p-6 shadow-2xl space-y-5 font-sans my-8">
            <div className="flex justify-between items-center border-b border-[#26333F] pb-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#5B8FBF] uppercase tracking-widest block">
                  {editingClient ? 'MODIFICAÇÃO CADASTRAL' : 'NOVA ADMISSÃO DE CLIENTE'}
                </span>
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mt-0.5">
                  <Building2 className="h-5 w-5 text-[#5B8FBF]" />
                  {editingClient
                    ? `Editar Cliente: ${editingClient.name}`
                    : 'Registo de Novo Cliente Comercial'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingClient(null);
                }}
                className="rounded-lg p-1 text-slate-400 hover:text-white hover:bg-[#182430] transition text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="space-y-4 text-xs">
              {/* Secção 1: Identificação Fiscal & Nomes */}
              <div className="rounded-xl border border-[#26333F] bg-[#182430] p-4 space-y-3">
                <span className="font-bold text-slate-200 block text-xs border-b border-[#26333F] pb-2">
                  1. Identificação Fiscal &amp; Razão Social
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-8">
                    <label className="text-slate-300 block mb-1 font-bold">
                      Razão Social / Nome da Empresa Oficial <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ex: Unitel S.A. Angola ou Pumangol Logística"
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                      required
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="text-sky-300 block mb-1 font-bold font-mono">
                      NIF / NIPC Angolano <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.taxId}
                      onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                      placeholder="Ex: 5417088921"
                      className="w-full rounded-lg border-2 border-sky-500/50 bg-[#0B1119] px-3 py-2 text-white font-mono font-bold focus:border-sky-400 focus:outline-none"
                      required
                    />
                  </div>

                  <div className="sm:col-span-8">
                    <label className="text-slate-300 block mb-1">
                      Nome Comercial / Marca (Fantasia)
                    </label>
                    <input
                      type="text"
                      value={formData.tradeName}
                      onChange={(e) => setFormData({ ...formData, tradeName: e.target.value })}
                      placeholder="Ex: Unitel Telecomunicações"
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="text-slate-300 block mb-1 font-mono">
                      Código Interno NEXXUS
                    </label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono uppercase focus:border-[#5B8FBF] focus:outline-none"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Secção 2: Localização & Contactos */}
              <div className="rounded-xl border border-[#26333F] bg-[#182430] p-4 space-y-3">
                <span className="font-bold text-slate-200 block text-xs border-b border-[#26333F] pb-2">
                  2. Sede, Província &amp; Interlocutores
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-slate-300 block mb-1 font-bold">Província (Sede):</label>
                    <select
                      value={formData.province}
                      onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                    >
                      {PROVINCES_ANGOLA.map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-slate-300 block mb-1">Endereço da Sede / Armazém:</label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Ex: Polo Industrial de Viana, Km 25, Luanda"
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-bold">Pessoa de Contacto:</label>
                    <input
                      type="text"
                      value={formData.contactPerson}
                      onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                      placeholder="Ex: Eng.º Mário Baptista"
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-bold">Telefone Principal:</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+244 923 000 000"
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1">E-mail Corporativo:</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="logistica@empresa.ao"
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Secção 3: Parâmetros Comerciais, Limite de Crédito & Segmento */}
              <div className="rounded-xl border border-[#26333F] bg-[#182430] p-4 space-y-3">
                <span className="font-bold text-slate-200 block text-xs border-b border-[#26333F] pb-2">
                  3. Condições Comerciais &amp; Gestão de Risco
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-slate-300 block mb-1 font-bold">Segmento:</label>
                    <select
                      value={formData.segment}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          segment: e.target.value as ClientCustomer['segment'],
                        })
                      }
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                    >
                      <option value="PETROLEO_GAS">Petróleo &amp; Gás</option>
                      <option value="GRANDE_DISTRIBUICAO">Grande Distribuição</option>
                      <option value="BEBIDAS_ALIMENTAR">Indústria &amp; Bebidas</option>
                      <option value="CONSTRUCAO_MINAS">Construção &amp; Mineração</option>
                      <option value="TELECOMUNICACOES">Telecomunicações</option>
                      <option value="AGROINDUSTRIA">Agroindústria</option>
                      <option value="GERAL">Comércio Geral</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-bold">
                      Limite de Crédito (Kz):
                    </label>
                    <input
                      type="number"
                      step="500000"
                      value={formData.creditLimitAoa}
                      onChange={(e) =>
                        setFormData({ ...formData, creditLimitAoa: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-emerald-400 font-mono font-bold focus:border-[#5B8FBF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-bold">
                      Prazo de Pagamento:
                    </label>
                    <select
                      value={formData.paymentTermsDays}
                      onChange={(e) =>
                        setFormData({ ...formData, paymentTermsDays: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                    >
                      <option value={0}>Pronto Pagamento (0 dias)</option>
                      <option value={15}>15 dias após fatura</option>
                      <option value={30}>30 dias após fatura (Padrão)</option>
                      <option value={45}>45 dias após fatura</option>
                      <option value={60}>60 dias após fatura</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-bold">Estado da Conta:</label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          status: e.target.value as ClientCustomer['status'],
                        })
                      }
                      className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                    >
                      <option value="ativo">Ativo (Pode contratar fretes)</option>
                      <option value="bloqueado">Bloqueado (Suspenso)</option>
                      <option value="inativo">Inativo</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-slate-300 block mb-1">
                    Notas Operacionais &amp; Particularidades de Carga:
                  </label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Ex: Carga habitualmente paletizada, exige seguro de transporte de alto valor..."
                    className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingClient(null);
                  }}
                  className="rounded-xl border border-[#26333F] bg-[#182430] hover:bg-[#26333F] px-5 py-2.5 text-slate-300 hover:text-white font-bold transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-[#5B8FBF] to-[#4A7CA9] hover:from-[#4A7CA9] hover:to-[#396B98] px-6 py-2.5 text-white font-bold transition shadow-lg shadow-blue-900/40 cursor-pointer"
                >
                  {saving
                    ? 'A guardar no sistema...'
                    : editingClient
                    ? 'Guardar Alterações'
                    : 'Registar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
