/**
 * AGT — Retenção na fonte (Angola).
 *
 * Aplicável a facturas de prestação de serviços e outros rendimentos.
 * Taxa padrão sobre serviços: 6.5% (mencionada em analise_1.md).
 *
 * Fonte: Mapa Mestre v2.4 §9.
 */

import { getAGTRetentionTable } from './brackets';

export interface AGTRetentionResult {
  /** Base de cálculo (valor da factura). */
  base: number;
  /** Tipo de retenção aplicada. */
  type: 'service' | 'labor' | 'capital';
  /** Taxa aplicada. */
  rate: number;
  /** Valor retido (Kz). */
  retained: number;
  /** Valor líquido a pagar ao fornecedor (Kz). */
  net: number;
  /** Tabela usada (label). */
  tableLabel: string;
}

/**
 * Calcula a retenção AGT sobre uma factura.
 *
 * @param invoiceAmountKz Montante da factura em Kwanzas
 * @param type Tipo de rendimento (service = 6.5%, labor = 15%, capital = 15%)
 * @param date Data de referência
 * @returns Resultado detalhado
 */
export function calculateAGTRetention(
  invoiceAmountKz: number,
  type: 'service' | 'labor' | 'capital' = 'service',
  date = new Date()
): AGTRetentionResult {
  const table = getAGTRetentionTable(date);
  const base = Math.max(0, invoiceAmountKz);
  const rate =
    type === 'service' ? table.serviceRate :
    type === 'labor' ? table.laborRate :
    table.capitalRate;

  const retained = Math.round(base * rate);
  const net = base - retained;

  return {
    base,
    type,
    rate,
    retained,
    net,
    tableLabel: table.label,
  };
}

/**
 * Calcula IVA + retenção AGT sobre uma factura de serviço.
 * Útil para o módulo FMS ao emitir facturas certificadas.
 */
export function calculateInvoiceWithRetention(
  servicesAmountKz: number,
  goodsAmountKz = 0,
  date = new Date()
): {
  services: number;
  goods: number;
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  totalWithVat: number;
  agtRetention: number;
  netToReceive: number;
} {
  const vatTable = (getAGTRetentionTable(date), undefined); // placeholder
  // IVA sobre bens + serviços
  const vatRate = 0.14; // ver brackets.ts VAT_TABLES
  const subtotal = servicesAmountKz + goodsAmountKz;
  const vatAmount = Math.round(subtotal * vatRate);
  const totalWithVat = subtotal + vatAmount;

  // Retenção AGT apenas sobre serviços
  const agtRetention = calculateAGTRetention(servicesAmountKz, 'service', date);

  return {
    services: servicesAmountKz,
    goods: goodsAmountKz,
    subtotal,
    vatRate,
    vatAmount,
    totalWithVat,
    agtRetention: agtRetention.retained,
    netToReceive: totalWithVat - agtRetention.retained,
  };
}
