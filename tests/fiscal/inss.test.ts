/**
 * Testes INSS — Segurança Social (Angola).
 *
 * Valida: 3% trabalhador, 8% entidade patronal, teto mensal.
 * Executar: bun test tests/fiscal/inss.test.ts
 */

import { test, expect, describe } from 'bun:test';
import { calculateINSS, calculateNetSalary } from '../../src/shared/fiscal/inss';

describe('INSS — Contribuições', () => {
  test('trabalhador: 3% sobre salário abaixo do teto', () => {
    const result = calculateINSS(100000);
    expect(result.employeeContribution).toBe(3000); // 100000 × 0.03
    expect(result.employerContribution).toBe(8000); // 100000 × 0.08
    expect(result.totalContribution).toBe(11000);
  });

  test('salário acima do teto: base limitada ao teto', () => {
    const result = calculateINSS(500000);
    // Teto = 250000
    expect(result.base).toBe(250000);
    expect(result.employeeContribution).toBe(7500); // 250000 × 0.03
    expect(result.employerContribution).toBe(20000); // 250000 × 0.08
  });

  test('salário exatamente no teto', () => {
    const result = calculateINSS(250000);
    expect(result.base).toBe(250000);
    expect(result.employeeContribution).toBe(7500);
  });

  test('total INSS = employee + employer', () => {
    const result = calculateINSS(150000);
    expect(result.totalContribution).toBe(
      result.employeeContribution + result.employerContribution
    );
  });

  test('salário zero retorna contribuições zero', () => {
    const result = calculateINSS(0);
    expect(result.employeeContribution).toBe(0);
    expect(result.employerContribution).toBe(0);
  });
});

describe('INSS — Salário líquido', () => {
  test('líquido = bruto − IRT − INSS trabalhador', () => {
    const net = calculateNetSalary(200000);
    // IRT sobre 200000: (200000 × 0.20) − 19500 = 40000 - 19500 = 20500
    // INSS trabalhador: 200000 × 0.03 = 6000
    // Líquido: 200000 - 20500 - 6000 = 173500
    expect(net.gross).toBe(200000);
    expect(net.irt).toBe(20500);
    expect(net.inssEmployee).toBe(6000);
    expect(net.net).toBe(173500);
  });
});
