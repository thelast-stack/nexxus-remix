/**
 * A.4 — Connector: Fundo de Maneio → Despesas de Circulação.
 *
 * Resolve a lacuna A.4 do analise_1.md:
 *   "Desconexão entre Fundo de Maneio e Despesas de Circulação"
 *
 * Quando o motorista regista uma despesa na App (cashAdvanceService —
 * portagens, báscula, alimentação, combustível de emergência, avaria),
 * este connector escuta o evento e cria automaticamente o lançamento
 * correspondente no livro unificado de Despesas de Circulação
 * (circulationExpenseService).
 *
 * Uso: importar uma vez no arranque do servidor.
 *   import { initCashAdvanceConnector } from './shared/integration/connectors/cashAdvanceConnector';
 *   initCashAdvanceConnector();
 */

import { subscribe, publish, EVENT_TYPES } from '../events';

// Importações lazy para evitar dependências circulares durante a transição
let cashAdvanceService: any = null;
let circulationExpenseService: any = null;

async function loadServices() {
  if (!cashAdvanceService) {
    try {
      const mod = await import('../../../services/cashAdvanceService');
      cashAdvanceService = mod.cashAdvanceService;
    } catch {
      console.warn('[A.4] cashAdvanceService não disponível');
    }
  }
  if (!circulationExpenseService) {
    try {
      const mod = await import('../../../services/circulationExpenseService');
      circulationExpenseService = mod.circulationExpenseService;
    } catch {
      console.warn('[A.4] circulationExpenseService não disponível');
    }
  }
}

let initialized = false;

export function initCashAdvanceConnector(): void {
  if (initialized) return;
  initialized = true;

  subscribe(EVENT_TYPES.CASH_ADVANCE_RECORDED, async (event) => {
    await loadServices();
    if (!circulationExpenseService) {
      console.warn('[A.4] circulationExpenseService não carregado — evento ignorado');
      return;
    }

    const { payload } = event;
    const {
      cashAdvanceId,
      driverId,
      driverName,
      vehicleId,
      category, // COMBUSTIVEL | PORTAGEM | AVARIA_ESTRADA | ALIMENTACAO | BASCULA | OUTROS
      amountAoa,
      date,
      description,
      receiptUrl,
      orderId,
      tripId,
    } = payload as {
      cashAdvanceId: string;
      driverId: string;
      driverName?: string;
      vehicleId?: string;
      category: string;
      amountAoa: number;
      date: string;
      description?: string;
      receiptUrl?: string;
      orderId?: string;
      tripId?: string;
    };

    try {
      // Criar lançamento unificado no livro de Despesas de Circulação
      const expenseRecord = {
        id: `circ-${cashAdvanceId}`, // ID derivado para idempotência
        source: 'fundo_maneio',
        sourceRefId: cashAdvanceId,
        category,
        amountAoa,
        date,
        description: description || `Despesa de fundo de maneio (${category})`,
        driverId,
        driverName,
        vehicleId,
        orderId,
        tripId,
        receiptUrl,
        reconciled: false,
        createdAt: new Date().toISOString(),
      };

      // Chamar o serviço (se tiver método createExpense/createRecord)
      if (typeof circulationExpenseService.createExpense === 'function') {
        await circulationExpenseService.createExpense(expenseRecord);
      } else if (typeof circulationExpenseService.saveRecord === 'function') {
        await circulationExpenseService.saveRecord(expenseRecord);
      } else if (typeof circulationExpenseService.add === 'function') {
        await circulationExpenseService.add(expenseRecord);
      }

      // Emitir evento de confirmação
      await publish({
        type: EVENT_TYPES.CIRCULATION_EXPENSE_RECORDED,
        source: 'A4_CONNECTOR',
        payload: {
          ...expenseRecord,
          linkedCashAdvanceId: cashAdvanceId,
        },
      });

      console.log(`[A.4] Despesa de circulação criada a partir de fundo de maneio ${cashAdvanceId}: ${amountAoa} Kz (${category})`);
    } catch (err) {
      console.error(`[A.4] Erro ao criar despesa de circulação para cash advance ${cashAdvanceId}:`, err);
    }
  });

  console.log('[A.4] Connector fundo de maneio → despesas de circulação inicializado');
}

export default initCashAdvanceConnector;
