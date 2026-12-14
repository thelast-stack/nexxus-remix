/**
 * IRT — Imposto sobre Rendimentos do Trabalho (Angola).
 *
 * Cálculo marginal mensal conforme tabelas em `brackets.ts`.
 * Fórmula: IRT = (base × taxa) − dedução acumulada
 *
 * Fonte: Mapa Mestre v2.4 §9.
 */

import { getIRTTable, type TaxBracket } from './brackets';

export interface IRTResult {
  /** Base tributável mensal (Kz). */
  base: number;
  /** Taxa marginal efectiva. */
  marginalRate: number;
  /** Imposto mensal (Kz). */
  tax: number;
  /** Taxa efectiva (tax / base). */
  effectiveRate: number;
  /** Escalão aplicado. */
  bracket: TaxBracket;
  /** Tabela usada (label). */
  tableLabel: string;
}

/**
 * Calcula o IRT mensal sobre um salário bruto.
 *
 * @param grossSalaryKz Salário bruto mensal em Kwanzas
 * @param date Data de referência (para seleccionar tabela vigente)
 * @returns Resultado detalhado do cálculo
 */
export function calculateIRT(grossSalaryKz: number, date = new Date()): IRTResult {
  const table = getIRTTable(date);
  const base = Math.max(0, grossSalaryKz);

  // Encontrar o escalão aplicável
  const bracket = table.brackets.find((b) => base <= b.upTo) ??
    table.brackets[table.brackets.length - 1];

  // Fórmula: (base × taxa marginal) − dedução acumulada
  const tax = Math.max(0, base * bracket.rate - bracket.deduction);
  const effectiveRate = base > 0 ? tax / base : 0;

  return {
    base,
    marginalRate: bracket.rate,
    tax: Math.round(tax),
    effectiveRate,
    bracket,
    tableLabel: table.label,
  };
}

/**
 * Calcula o IRT anual multiplicando o mensal por 13 (inclui 13.º mês / subsídio de Natal).
 * Nota: confirmar se o 13.º é tributado separadamente ou junto.
 */
export function calculateIRTAnnual(monthlyGrossKz: number, date = new Date()): {
  monthly: IRTResult;
  annualTax: number;
} {
  const monthly = calculateIRT(monthlyGrossKz, date);
  return {
    monthly,
    annualTax: monthly.tax * 13, // 12 meses + 13.º (confirmar regime)
  };
}

/**
 * Simulação rápida para debug.
 */
export function simulateIRT(salaries: number[]): Array<{ salary: number; tax: number; net: number }> {
  return salaries.map((s) => {
    const r = calculateIRT(s);
    return { salary: s, tax: r.tax, net: s - r.tax };
  });
}
