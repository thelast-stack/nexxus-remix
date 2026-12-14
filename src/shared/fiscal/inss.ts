/**
 * INSS — Segurança Social (Angola).
 *
 * Decreto Presidencial n.º 227/18:
 *   - Trabalhador: 3% sobre base (com tecto)
 *   - Entidade patronal: 8% sobre base (com tecto)
 *
 * Fonte: Mapa Mestre v2.4 §9.
 */

import { getINSSTable } from './brackets';

export interface INSSResult {
  /** Base de incidência (min(gross, ceiling)). */
  base: number;
  /** Salário bruto original. */
  grossSalary: number;
  /** Contribuição do trabalhador (3% sobre base). */
  employeeContribution: number;
  /** Contribuição da entidade patronal (8% sobre base). */
  employerContribution: number;
  /** Total INSS (employee + employer). */
  totalContribution: number;
  /** Teto mensal aplicado. */
  ceiling: number;
  /** Tabela usada (label). */
  tableLabel: string;
}

/**
 * Calcula as contribuições INSS (trabalhador + entidade patronal).
 *
 * @param grossSalaryKz Salário bruto mensal em Kwanzas
 * @param date Data de referência
 * @returns Resultado detalhado
 */
export function calculateINSS(grossSalaryKz: number, date = new Date()): INSSResult {
  const table = getINSSTable(date);
  const base = Math.min(grossSalaryKz, table.salaryCeiling);

  const employeeContribution = Math.round(base * table.employeeRate);
  const employerContribution = Math.round(base * table.employerRate);

  return {
    base,
    grossSalary: grossSalaryKz,
    employeeContribution,
    employerContribution,
    totalContribution: employeeContribution + employerContribution,
    ceiling: table.salaryCeiling,
    tableLabel: table.label,
  };
}

/**
 * Salário líquido após IRT + INSS trabalhador.
 */
export function calculateNetSalary(grossSalaryKz: number, date = new Date()): {
  gross: number;
  irt: number;
  inssEmployee: number;
  net: number;
} {
  const irt = calculateIRT(grossSalaryKz, date);
  const inss = calculateINSS(grossSalaryKz, date);
  const net = grossSalaryKz - irt.tax - inss.employeeContribution;
  return {
    gross: grossSalaryKz,
    irt: irt.tax,
    inssEmployee: inss.employeeContribution,
    net: Math.round(net),
  };
}

import { calculateIRT } from './irt';
