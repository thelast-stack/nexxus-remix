/**
 * FIFO — First In, First Out.
 *
 * Consumo de stock por ordem de antiguidade do lote.
 * Fonte: Mapa Mestre v2.4 §4 (WMS — Armazéns e stocks).
 */

export interface StockLot {
  id: string;
  itemId: string;
  quantity: number;
  unitCost: number;
  receivedAt: Date;
  /** Lote/série para rastreabilidade. */
  lotNumber?: string;
}

export interface FIFOConsumption {
  /** Lotes consumidos (do mais antigo ao mais recente). */
  consumed: Array<{
    lotId: string;
    lotNumber?: string;
    quantity: number;
    unitCost: number;
    cost: number;
  }>;
  /** Quantidade total consumida. */
  totalQuantity: number;
  /** Custo total do consumo. */
  totalCost: number;
  /** Custo médio ponderado (totalCost / totalQuantity). */
  weightedAverageCost: number;
  /** Quantidade que não pôde ser satisfeita (stock insuficiente). */
  shortfall: number;
}

/**
 * Consome uma quantidade de stock usando FIFO.
 *
 * @param lots Lotes disponíveis (serão ordenados por receivedAt asc)
 * @param quantityToConsume Quantidade a consumir
 * @returns Detalhe do consumo
 */
export function consumeFIFO(
  lots: StockLot[],
  quantityToConsume: number
): FIFOConsumption {
  // Ordenar por antiguidade (mais antigo primeiro)
  const sorted = [...lots]
    .filter((l) => l.quantity > 0)
    .sort((a, b) => a.receivedAt.getTime() - b.receivedAt.getTime());

  let remaining = quantityToConsume;
  const consumed: FIFOConsumption['consumed'] = [];
  let totalCost = 0;
  let totalQuantity = 0;

  for (const lot of sorted) {
    if (remaining <= 0) break;

    const takeQty = Math.min(lot.quantity, remaining);
    const cost = takeQty * lot.unitCost;

    consumed.push({
      lotId: lot.id,
      lotNumber: lot.lotNumber,
      quantity: takeQty,
      unitCost: lot.unitCost,
      cost,
    });

    totalQuantity += takeQty;
    totalCost += cost;
    remaining -= takeQty;
  }

  return {
    consumed,
    totalQuantity,
    totalCost: Math.round(totalCost * 100) / 100,
    weightedAverageCost: totalQuantity > 0 ? Math.round((totalCost / totalQuantity) * 100) / 100 : 0,
    shortfall: remaining,
  };
}

/**
 * Valorização de stock restante após consumo FIFO.
 */
export function valueRemainingStock(lots: StockLot[]): {
  totalQuantity: number;
  totalValue: number;
  weightedAverageCost: number;
} {
  const totalQuantity = lots.reduce((sum, l) => sum + l.quantity, 0);
  const totalValue = lots.reduce((sum, l) => sum + l.quantity * l.unitCost, 0);
  return {
    totalQuantity,
    totalValue: Math.round(totalValue * 100) / 100,
    weightedAverageCost: totalQuantity > 0 ? Math.round((totalValue / totalQuantity) * 100) / 100 : 0,
  };
}
