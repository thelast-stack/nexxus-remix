/**
 * Event bus interno — pub/sub entre domínios.
 *
 * Permite que domínios comuniquem via eventos sem acoplamento directo.
 * Exemplo: quando uma ordem é concluída (TMS), emite evento 'order.completed'
 * que o FMS consome para gerar factura.
 */

export type DomainEvent = {
  id: string;
  type: string; // order.completed, invoice.paid, vehicle.imobilizada, etc.
  source: string; // domínio emissor
  payload: Record<string, unknown>;
  timestamp: string;
  correlationId?: string;
};

type EventHandler = (event: DomainEvent) => void | Promise<void>;

const handlers = new Map<string, EventHandler[]>();
const history: DomainEvent[] = [];
const MAX_HISTORY = 1000;

export function subscribe(eventType: string, handler: EventHandler): () => void {
  if (!handlers.has(eventType)) {
    handlers.set(eventType, []);
  }
  handlers.get(eventType)!.push(handler);
  return () => {
    const arr = handlers.get(eventType);
    if (arr) {
      const idx = arr.indexOf(handler);
      if (idx >= 0) arr.splice(idx, 1);
    }
  };
}

export async function publish(event: Omit<DomainEvent, 'id' | 'timestamp'>): Promise<void> {
  const fullEvent: DomainEvent = {
    ...event,
    id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
  };

  history.push(fullEvent);
  if (history.length > MAX_HISTORY) history.shift();

  const handlersForType = handlers.get(event.type) || [];
  const handlersForAll = handlers.get('*') || [];
  const allHandlers = [...handlersForType, ...handlersForAll];

  for (const handler of allHandlers) {
    try {
      await handler(fullEvent);
    } catch (err) {
      console.error(`[event-bus] Handler error for ${event.type}:`, err);
    }
  }
}

export function getHistory(eventType?: string, limit = 100): DomainEvent[] {
  const filtered = eventType ? history.filter((e) => e.type === eventType) : history;
  return filtered.slice(-limit);
}

// Eventos comuns do sistema
export const EVENT_TYPES = {
  ORDER_COMPLETED: 'order.completed',
  ORDER_CANCELLED: 'order.cancelled',
  INVOICE_PAID: 'invoice.paid',
  INVOICE_ISSUED: 'invoice.issued',
  VEHICLE_IMOBILIZED: 'vehicle.imobilized',
  VEHICLE_AVAILABLE: 'vehicle.available',
  DRIVER_FATIGUE: 'driver.fatigue',
  MAINTENANCE_COMPLETED: 'maintenance.completed',
  INCIDENT_REPORTED: 'incident.reported',
  DELIVERY_CONFIRMED: 'delivery.confirmed',
  CASH_ADVANCE_RECORDED: 'cash_advance.recorded',
  CIRCULATION_EXPENSE_RECORDED: 'circulation_expense.recorded',
} as const;
