/**
 * Testes IRT — Imposto sobre Rendimentos do Trabalho (Angola).
 *
 * Valida cálculo marginal conforme tabela 2024 (Lei n.º 12/23).
 * Executar: bun test tests/fiscal/irt.test.ts
 */

import { test, expect, describe } from 'bun:test';
import { calculateIRT, calculateIRTAnnual, simulateIRT } from '../../src/shared/fiscal/irt';

describe('IRT — Cálculo marginal Angola', () => {
  test('salário até 70.000 Kz é isento (0 Kz)', () => {
    const result = calculateIRT(50000);
    expect(result.tax).toBe(0);
    expect(result.marginalRate).toBe(0);
    expect(result.effectiveRate).toBe(0);
  });

  test('salário exatamente 70.000 Kz (limite isenção) é isento', () => {
    const result = calculateIRT(70000);
    expect(result.tax).toBe(0);
  });

  test('salário de 100.000 Kz fica no escalão 2 (10%)', () => {
    const result = calculateIRT(100000);
    // (100000 × 0.10) − 7000 = 10000 - 7000 = 3000
    expect(result.tax).toBe(3000);
    expect(result.marginalRate).toBe(0.10);
  });

  test('salário de 150.000 Kz fica no escalão 3 (15%)', () => {
    const result = calculateIRT(150000);
    // (150000 × 0.15) − 12000 = 22500 - 12000 = 10500
    expect(result.tax).toBe(10500);
    expect(result.marginalRate).toBe(0.15);
  });

  test('salário de 250.000 Kz fica no escalão 4 (20%)', () => {
    const result = calculateIRT(250000);
    // (250000 × 0.20) − 19500 = 50000 - 19500 = 30500
    expect(result.tax).toBe(30500);
    expect(result.marginalRate).toBe(0.20);
  });

  test('salário de 500.000 Kz fica no escalão 5 (25%)', () => {
    const result = calculateIRT(500000);
    // (500000 × 0.25) − 32000 = 125000 - 32000 = 93000
    expect(result.tax).toBe(93000);
    expect(result.marginalRate).toBe(0.25);
  });

  test('salário de 1.000.000 Kz fica no escalão 6 (30%)', () => {
    const result = calculateIRT(1000000);
    // (1000000 × 0.30) − 57000 = 300000 - 57000 = 243000
    expect(result.tax).toBe(243000);
    expect(result.marginalRate).toBe(0.30);
  });

  test('taxa efectiva é sempre <= taxa marginal', () => {
    for (const salary of [80000, 120000, 200000, 400000, 800000]) {
      const result = calculateIRT(salary);
      expect(result.effectiveRate).toBeLessThanOrEqual(result.marginalRate);
    }
  });

  test('salário negativo retorna 0', () => {
    const result = calculateIRT(-10000);
    expect(result.tax).toBe(0);
    expect(result.base).toBe(0);
  });
});

describe('IRT — Anual', () => {
  test('IRT anual = mensal × 13', () => {
    const annual = calculateIRTAnnual(200000);
    expect(annual.annualTax).toBe(annual.monthly.tax * 13);
  });
});

describe('IRT — Simulação', () => {
  test('simulação cobre vários escalões', () => {
    const sim = simulateIRT([50000, 100000, 200000, 500000]);
    expect(sim).toHaveLength(4);
    expect(sim[0].tax).toBe(0);
    expect(sim[3].tax).toBeGreaterThan(sim[0].tax);
  });
});
