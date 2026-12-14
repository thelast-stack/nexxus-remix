/**
 * Tabelas fiscais angolanas — parametrizadas por vigência.
 *
 * Fonte: Mapa Mestre v2.4 §9 (Conformidade legal angolana) e §12:
 *   "Regras legais (IRT, AGT, INSS) parametrizadas por vigência, não hardcoded."
 *
 * ⚠️ VALIDAÇÃO OBRIGATÓRIA: os valores abaixo são aproximações baseadas
 * na Lei n.º 12/23 (LGT), Decreto Presidencial n.º 227/18 (INSS) e
 * legislação tributária da AGT. Antes de produção, confirmar textos
 * integrais, alterações e vigências com advogado angolano e contabilista
 * habilitado.
 */

export interface TaxBracket {
  /** Limite superior do escalão (Kz/mês). Infinity para o último escalão. */
  upTo: number;
  /** Taxa marginal aplicável neste escalão. */
  rate: number; // 0..1
  /** Parcela a abater (dedução acumulada dos escalões anteriores). */
  deduction: number; // Kz
}

export interface FiscalPeriod {
  /** Início da vigência (YYYY-MM-DD). */
  from: string;
  /** Fim da vigência (YYYY-MM-DD). Null = vigente. */
  to: string | null;
  /** Etiqueta humana (ex.: "IRT 2024"). */
  label: string;
}

/**
 * Tabelas IRT (Imposto sobre Rendimentos do Trabalho) — Angola.
 * Base mensal em Kwanzas.
 *
 * Valores aproximados conforme reforma da Lei n.º 12/23 (LGT).
 * Validar com contabilista habilitado antes de produção.
 */
export const IRT_TABLES: Array<FiscalPeriod & { brackets: TaxBracket[] }> = [
  {
    from: '2024-01-01',
    to: null, // vigente
    label: 'IRT 2024 (Lei n.º 12/23)',
    brackets: [
      { upTo: 70000,   rate: 0.00, deduction: 0 },
      { upTo: 100000,  rate: 0.10, deduction: 7000 },
      { upTo: 150000,  rate: 0.15, deduction: 12000 },
      { upTo: 250000,  rate: 0.20, deduction: 19500 },
      { upTo: 500000,  rate: 0.25, deduction: 32000 },
      { upTo: Infinity, rate: 0.30, deduction: 57000 },
    ],
  },
];

/**
 * Tabelas INSS (Segurança Social) — Angola.
 * Decreto Presidencial n.º 227/18.
 *
 * - Trabalhador: 3% sobre base (com tecto)
 * - Entidade patronal: 8% sobre base (com tecto)
 */
export const INSS_TABLES: Array<{
  from: string;
  to: string | null;
  label: string;
  employeeRate: number;
  employerRate: number;
  /** Teto mensal para cálculo da contribuição (Kz). */
  salaryCeiling: number;
}> = [
  {
    from: '2019-01-01',
    to: null,
    label: 'INSS (Decreto Presidencial n.º 227/18)',
    employeeRate: 0.03,
    employerRate: 0.08,
    salaryCeiling: 250000, // validar tecto vigente
  },
];

/**
 * Retenção na fonte AGT sobre serviços — Angola.
 * Aplicável a facturas de prestação de serviços.
 *
 * ⚠️ A taxa de 6.5% é mencionada no analise_1.md como retenção aplicada
 * nas facturas AGT. Validar tipo de serviço e regime aplicável.
 */
export const AGT_RETENTION_TABLES: Array<{
  from: string;
  to: string | null;
  label: string;
  /** Taxa de retenção sobre serviços. */
  serviceRate: number;
  /** Taxa de retenção sobre rendimentos de trabalho (quando aplicável). */
  laborRate: number;
  /** Taxa de retenção sobre rendimentos de capital. */
  capitalRate: number;
}> = [
  {
    from: '2024-01-01',
    to: null,
    label: 'Retenção AGT (6.5% serviços)',
    serviceRate: 0.065,
    laborRate: 0.15,
    capitalRate: 0.15,
  },
];

/**
 * IVA Angola — taxa normal.
 * Nota: o IVA em Angola foi introduzido em 2019 (substituiu o Consumo).
 * Taxa normal: 14% (validar vigência).
 */
export const VAT_TABLES: Array<{
  from: string;
  to: string | null;
  label: string;
  standardRate: number;
  reducedRate: number;
  exemptCategories: string[];
}> = [
  {
    from: '2019-01-01',
    to: null,
    label: 'IVA Angola',
    standardRate: 0.14,
    reducedRate: 0.05,
    exemptCategories: ['educacao', 'saude', 'transporte_publico_passageiros'],
  },
];

/**
 * Devolve a tabela IRT vigente numa data.
 */
export function getIRTTable(date = new Date()) {
  const iso = date.toISOString().slice(0, 10);
  return (
    IRT_TABLES.find((t) => t.from <= iso && (t.to === null || t.to >= iso)) ??
    IRT_TABLES[IRT_TABLES.length - 1]
  );
}

export function getINSSTable(date = new Date()) {
  const iso = date.toISOString().slice(0, 10);
  return (
    INSS_TABLES.find((t) => t.from <= iso && (t.to === null || t.to >= iso)) ??
    INSS_TABLES[INSS_TABLES.length - 1]
  );
}

export function getAGTRetentionTable(date = new Date()) {
  const iso = date.toISOString().slice(0, 10);
  return (
    AGT_RETENTION_TABLES.find((t) => t.from <= iso && (t.to === null || t.to >= iso)) ??
    AGT_RETENTION_TABLES[AGT_RETENTION_TABLES.length - 1]
  );
}

export function getVATTable(date = new Date()) {
  const iso = date.toISOString().slice(0, 10);
  return (
    VAT_TABLES.find((t) => t.from <= iso && (t.to === null || t.to >= iso)) ??
    VAT_TABLES[VAT_TABLES.length - 1]
  );
}
