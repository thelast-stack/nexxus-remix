/**
 * Testes AGT — Retenção na fonte (Angola).
 *
 * Valida: 6.5% sobre serviços, 15% sobre trabalho/capital.
 * Executar: bun test tests/fiscal/agt.test.ts
 */

import { test, expect, describe } from 'bun:test';
import { calculateAGTRetention, calculateInvoiceWithRetention } from '../../src/shared/fiscal/agt';

describe('AGT — Retenção na fonte', () => {
  test('retenção sobre serviços: 6.5%', () => {
    const result = calculateAGTRetention(1000000, 'service');
    expect(result.rate).toBe(0.065);
    expect(result.retained).toBe(65000); // 1000000 × 0.065
    expect(result.net).toBe(935000); // 1000000 - 65000
  });

  test('retenção sobre trabalho: 15%', () => {
    const result = calculateAGTRetention(500000, 'labor');
    expect(result.rate).toBe(0.15);
    expect(result.retained).toBe(75000);
  });

  test('retenção sobre capital: 15%', () => {
    const result = calculateAGTRetention(200000, 'capital');
    expect(result.rate).toBe(0.15);
    expect(result.retained).toBe(30000);
  });

  test('tipo por defeito é service', () => {
    const result = calculateAGTRetention(100000);
    expect(result.type).toBe('service');
    expect(result.rate).toBe(0.065);
  });

  test('factura zero retorna retenção zero', () => {
    const result = calculateAGTRetention(0, 'service');
    expect(result.retained).toBe(0);
    expect(result.net).toBe(0);
  });
});

describe('AGT — Factura com IVA + retenção', () => {
  test('factura de serviços: subtotal + IVA 14% - retenção 6.5% sobre serviços', () => {
    const result = calculateInvoiceWithRetention(500000, 0);
    // Subtotal: 500000
    // IVA: 500000 × 0.14 = 70000
    // Total com IVA: 570000
    // Retenção AGT sobre serviços: 500000 × 0.065 = 32500
    // Líquido a receber: 570000 - 32500 = 537500
    expect(result.subtotal).toBe(500000);
    expect(result.vatAmount).toBe(70000);
    expect(result.totalWithVat).toBe(570000);
    expect(result.agtRetention).toBe(32500);
    expect(result.netToReceive).toBe(537500);
  });

  test('factura mista (serviços + bens): retenção só sobre serviços', () => {
    const result = calculateInvoiceWithRetention(300000, 200000);
    // Subtotal: 500000
    // IVA: 500000 × 0.14 = 70000
    // Retenção AGT: 300000 × 0.065 = 19500 (só sobre serviços)
    expect(result.subtotal).toBe(500000);
    expect(result.agtRetention).toBe(19500);
  });
});
