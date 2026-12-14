/**
 * Event bus interno — pub/sub entre domínios.
 * Mapa Mestre §6 — Integração e interoperabilidade.
 *
 * Permite que domínios comuniquem via eventos sem acoplamento directo.
 * Ex: TMS emite 'order.delivered' → FMS reage para facturar.
 */

type EventHandler = (payload: unknown) => void | Promise<void>;

interface DomainEvent {
  id: string;
  type: string; // 'order.created', 'invoice.paid', 'maintenance.completed'
  sourceDomain: string;
  payload: unknown;
  timestamp: string;
  /** ID de correlação para rastrear processo. */
  correlationId?: string;
}

class EventBus {
  private handlers = new Map<string, Set<EventHandler>>();
  private history: DomainEvent[] = [];
  private maxHistory = 1000;

  /** Regista um handler para um tipo de evento. */
  on(eventType: string, handler: EventHandler): () => void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }
    this.handlers.get(eventType)!.add(handler);
    return () => this.handlers.get(eventType)?.delete(handler);
  }

  /** Publica um evento. */
  async emit(eventType: string, payload: unknown, sourceDomain: string, correlationId?: string): Promise<void> {
 const event: DomainEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type: eventType,
      sourceDomain,
      payload,
      timestamp: new Date().toISOString(),
      correlationId,
    };

    // Guardar no histórico
    this.history.unshift(event);
    if (this.history.length > this.maxHistory) {
      this.history = this.history.slice(0, this.maxHistory);
    }

    // Notificar handlers
    const handlers = this.handlers.get(eventType);
    if (handlers) {
      const promises = Array.from(handlers).map(async (h) => {
        try {
          await h(payload);
        } catch (err) {
          console.error(`[event-bus] Erro no handler para '${eventType}':`, err);
        }
      });
      await Promise.all(promises);
    }
  }

  /** Devolve o histórico recente de eventos. */
  getHistory(limit = 100): DomainEvent[] {
    return this.history.slice(0, limit);
  }

  /** Tipos de evento registados. */
  getRegisteredTypes(): string[] {
    return Array.from(this.handlers.keys());
  }
}

export const eventBus = new EventBus();

/**
 * Tipos de evento padronizados por domínio.
 * Usar estes em vez de strings arbitrrias.
 */
export const EventTypes = {
  // CRM
  CLIENT_CREATED: 'client.created',
  CLIENT_UPDATED: 'client.updated',
  CONTRACT_SIGNED: 'contract.signed',
  // TMS
  ORDER_CREATED: 'order.created',
  ORDER_ASSIGNED: 'order.assigned',
  ORDER_DISPATCHED: 'order.dispatched',
  ORDER_DELIVERED: 'order.delivered',
  ORDER_CANCELLED: 'order.cancelled',
  // WMS
  STOCK_RECEIVED: 'stock.received',
  STOCK_DISPATCHED: 'stock.dispatched',
  STOCK_LOW: 'stock.low',
  // CMMS
  WORK_ORDER_OPENED: 'work_order.opened',
  WORK_ORDER_COMPLETED: 'work_order.completed',
  VEHICLE_IMMOBILIZED: 'vehicle.immobilized',
  // FMS
  INVOICE_ISSUED: 'invoice.issued',
  INVOICE_PAID: 'invoice.paid',
  PAYMENT_MADE: 'payment.made',
  // HRMS
  PERSON_REGISTERED: 'person.registered',
  DRIVER_STATUS_CHANGED: 'driver.status_changed',
  // HSE
  INCIDENT_REPORTED: 'incident.reported',
  INCIDENT_RESOLVED: 'incident.resolved',
  // PROC
  PURCHASE_ORDER_APPROVED: 'purchase_order.approved',
  SUPPLIER_DELIVERY_RECEIVED: 'supplier.delivery_received',
} as const;
