/**
 * Testes FIFO — First In, First Out (WMS).
 *
 * Valida consumo de stock por antiguidade do lote.
 * Executar: bun test tests/fiscal/fifo.test.ts
 */

import { test, expect, describe } from 'bun:test';
import { consumeFIFO, valueRemainingStock, type StockLot } from '../../src/shared/fiscal/fifo';

function makeLot(id: string, qty: number, cost: number, daysAgo: number, lotNumber?: string): StockLot {
  return {
    id,
    itemId: 'item-1',
    quantity: qty,
    unitCost: cost,
    receivedAt: new Date(Date.now() - daysAgo * 86400000),
    lotNumber,
  };
}

describe('FIFO — Consumo de stock', () => {
  test('consome do lote mais antigo primeiro', () => {
    const lots = [
      makeLot('lot-new', 100, 10, 1, 'L-2024-002'),
      makeLot('lot-old', 100, 5, 10, 'L-2024-001'),
    ];
    const result = consumeFIFO(lots, 50);
    expect(result.consumed).toHaveLength(1);
    expect(result.consumed[0].lotId).toBe('lot-old');
    expect(result.consumed[0].quantity).toBe(50);
    expect(result.consumed[0].unitCost).toBe(5);
    expect(result.totalCost).toBe(250);
  });

  test('consome múltiplos lotes quando primeiro é insuficiente', () => {
    const lots = [
      makeLot('lot-a', 30, 10, 10, 'L-001'),
      makeLot('lot-b', 50, 15, 5, 'L-002'),
    ];
    const result = consumeFIFO(lots, 50);
    expect(result.consumed).toHaveLength(2);
    expect(result.consumed[0].lotId).toBe('lot-a');
    expect(result.consumed[0].quantity).toBe(30);
    expect(result.consumed[1].lotId).toBe('lot-b');
    expect(result.consumed[1].quantity).toBe(20);
    // (30 × 10) + (20 × 15) = 300 + 300 = 600
    expect(result.totalCost).toBe(600);
  });

  test('custo médio ponderado é correcto', () => {
    const lots = [
      makeLot('lot-a', 100, 10, 10),
      makeLot('lot-b', 100, 20, 5),
    ];
    const result = consumeFIFO(lots, 150);
    // Consome 100 do lot-a (1000) + 50 do lot-b (1000) = 2000
    // Média: 2000 / 150 = 13.33...
    expect(result.totalCost).toBe(2000);
    expect(result.weightedAverageCost).toBe(13.33);
  });

  test('shortfall quando stock é insuficiente', () => {
    const lots = [makeLot('lot-a', 50, 10, 10)];
    const result = consumeFIFO(lots, 100);
    expect(result.totalQuantity).toBe(50);
    expect(result.shortfall).toBe(50);
  });

  test('zero consumo retorna vazio', () => {
    const lots = [makeLot('lot-a', 100, 10, 10)];
    const result = consumeFIFO(lots, 0);
    expect(result.consumed).toHaveLength(0);
    expect(result.totalQuantity).toBe(0);
    expect(result.totalCost).toBe(0);
  });

  test('lotes com quantidade zero são ignorados', () => {
    const lots = [
      makeLot('lot-empty', 0, 10, 10),
      makeLot('lot-valid', 100, 15, 5),
    ];
    const result = consumeFIFO(lots, 50);
    expect(result.consumed[0].lotId).toBe('lot-valid');
  });
});

describe('FIFO — Valorização de stock restante', () => {
  test('total = soma de qty × cost', () => {
    const lots = [
      makeLot('lot-a', 100, 10, 10),
      makeLot('lot-b', 50, 20, 5),
    ];
    const val = valueRemainingStock(lots);
    expect(val.totalQuantity).toBe(150);
    expect(val.totalValue).toBe(2000); // 100×10 + 50×20 = 1000 + 1000
    expect(val.weightedAverageCost).toBe(13.33); // 2000/150
  });

  test('stock vazio retorna zeros', () => {
    const val = valueRemainingStock([]);
    expect(val.totalQuantity).toBe(0);
    expect(val.totalValue).toBe(0);
    expect(val.weightedAverageCost).toBe(0);
  });
});
