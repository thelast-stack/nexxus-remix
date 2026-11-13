/**
 * NEXXUS OrderService
 * Commercial Orders, Freight Generation, and Dispatch Lifecycle
 */

import { OrderStatus, TransportOrder } from '../types';
import { billingService } from './billingService';
import { db } from './storage';
import { correlatedDataService } from './correlatedDataService';

export interface CreateOrderDTO {
  clientName: string;
  clientTaxId: string;
  originCity: string;
  destinationCity: string;
  distanceKm: number;
  cargoDescription: string;
  cargoWeightTon: number;
  cargoType: 'geral' | 'refrigerada' | 'perigosa' | 'expresso';
}

export class OrderService {
  public async getOrders(): Promise<TransportOrder[]> {
    return db.getOrders();
  }

  public async getOrderById(id: string): Promise<TransportOrder | undefined> {
    const orders = await db.getOrders();
    return orders.find((o) => o.id === id);
  }

  public async createOrder(dto: CreateOrderDTO): Promise<TransportOrder> {
    const quote = billingService.calculateFreight(dto.distanceKm, dto.cargoWeightTon, dto.cargoType);
    const trackingCode = `NX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: TransportOrder = {
      id: `ord-${Date.now()}`,
      trackingCode,
      clientName: dto.clientName,
      clientTaxId: dto.clientTaxId,
      originCity: dto.originCity,
      destinationCity: dto.destinationCity,
      distanceKm: dto.distanceKm,
      cargoDescription: dto.cargoDescription,
      cargoWeightTon: dto.cargoWeightTon,
      cargoType: dto.cargoType,
      freightBaseValue: quote.freightBaseValue,
      fuelSurcharge: quote.fuelSurcharge,
      tollEstimate: quote.tollEstimate,
      totalAmount: quote.subtotal,
      estimatedMarginPercent: quote.estimatedMarginPercent,
      status: 'proforma_emitida',
      createdAt: new Date().toISOString(),
    };

    await db.saveOrder(newOrder);

    // Automatically trigger Proforma creation in Billing cluster
    await billingService.generateProforma(newOrder);

    return newOrder;
  }

  public async updateOrderStatus(orderId: string, newStatus: OrderStatus): Promise<TransportOrder> {
    const order = await this.getOrderById(orderId);
    if (!order) throw new Error('Pedido não encontrado');

    order.status = newStatus;
    if (newStatus === 'entregue') {
      order.deliveredAt = new Date().toISOString();

      // Liberta a viatura de volta para 'disponivel' para o Planeamento
      if (order.assignedVehicleId) {
        const vehicles = await db.getVehicles();
        const veh = vehicles.find((v) => v.id === order.assignedVehicleId);
        if (veh) {
          veh.status = 'disponivel';
          veh.activeOrderId = undefined;
          await db.saveVehicle(veh);
        }
      }

      // Liberta o condutor de volta para 'disponivel' para o Planeamento
      if (order.assignedDriverId) {
        const drivers = await db.getDrivers();
        const drv = drivers.find((d) => d.id === order.assignedDriverId);
        if (drv) {
          drv.status = 'disponivel';
          await db.saveDriver(drv);
        }
      }

      // Registo de Correlação Intersetorial: POD & Conclusão de Rota
      try {
        await correlatedDataService.saveRecord({
          originModule: 'app_motorista',
          originTab: 'Comprovativo_Entrega_POD',
          recordType: 'entrega_concluida',
          title: `Entrega Concluída ${order.trackingCode} (${order.destinationCity})`,
          data: {
            orderId: order.id,
            trackingCode: order.trackingCode,
            clientName: order.clientName,
            deliveredAt: order.deliveredAt,
            vehicleId: order.assignedVehicleId,
            driverId: order.assignedDriverId,
            totalAmount: order.totalAmount,
          },
          author: {
            id: order.assignedDriverId || 'motorista-app',
            name: 'Motorista de Bordo',
            role: 'motorista',
            origin_type: 'user',
          },
          crossReference: {
            order_id: order.id,
            tracking_code: order.trackingCode,
            vehicle_id: order.assignedVehicleId,
            driver_id: order.assignedDriverId,
            client_name: order.clientName,
            tags: ['POD_CONCLUIDO', 'ENTREGA', 'PLANEAMENTO_LIBERTO'],
          },
        });
      } catch (err) {
        console.debug('Order delivery correlation notice:', err);
      }
    }

    await db.saveOrder(order);
    return order;
  }

  /**
   * Dispatches an order: assigns an available vehicle and compliant driver,
   * transitioning state from 'pago' to 'em_transito'
   */
  public async dispatchOrder(
    orderId: string,
    vehicleId: string,
    driverId: string
  ): Promise<{ order: TransportOrder; message: string }> {
    const order = await this.getOrderById(orderId);
    if (!order) throw new Error('Pedido não encontrado');

    const vehicles = await db.getVehicles();
    const vehicle = vehicles.find((v) => v.id === vehicleId);
    if (!vehicle) throw new Error('Viatura não encontrada');

    if (vehicle.status !== 'disponivel') {
      throw new Error(`Viatura ${vehicle.plate} não está disponível (estado: ${vehicle.status}).`);
    }

    const drivers = await db.getDrivers();
    const driver = drivers.find((d) => d.id === driverId);
    if (!driver) throw new Error('Motorista não encontrado');

    if (driver.status === 'bloqueado_horas') {
      throw new Error(`Motorista ${driver.name} está bloqueado por limite legal de horas de condução.`);
    }

    // Link vehicle and driver
    order.status = 'em_transito';
    order.assignedVehicleId = vehicleId;
    order.assignedDriverId = driverId;

    vehicle.status = 'em_rota';
    vehicle.activeOrderId = orderId;
    vehicle.currentDriverId = driverId;

    driver.status = 'em_viagem';
    driver.assignedVehicleId = vehicleId;

    await db.saveOrder(order);
    await db.saveVehicle(vehicle);
    await db.saveDriver(driver);

    // Registo de Correlação: Despacho Planeamento -> App Motorista
    try {
      await correlatedDataService.saveRecord({
        originModule: 'planeamento',
        originTab: 'Despacho_&_Rotas',
        recordType: 'despacho_ativo',
        title: `Despacho de Carga ${order.trackingCode} → ${vehicle.plate}`,
        data: {
          orderId: order.id,
          trackingCode: order.trackingCode,
          originCity: order.originCity,
          destinationCity: order.destinationCity,
          vehicleId: vehicle.id,
          vehiclePlate: vehicle.plate,
          driverId: driver.id,
          driverName: driver.name,
          totalAmount: order.totalAmount,
          dispatchedAt: new Date().toISOString(),
        },
        author: {
          id: 'coordenador-despacho',
          name: 'Carlos Bento (Operações)',
          role: 'operacoes',
          origin_type: 'user',
        },
        crossReference: {
          order_id: order.id,
          tracking_code: order.trackingCode,
          vehicle_id: vehicle.id,
          vehicle_plate: vehicle.plate,
          driver_id: driver.id,
          driver_name: driver.name,
          tags: ['DESPACHO', 'PLANEAMENTO', 'APP_MOTORISTA_ATIVO'],
        },
      });
    } catch (err) {
      console.debug('Order dispatch correlation notice:', err);
    }

    return {
      order,
      message: `Carga ${order.trackingCode} despachada com sucesso com viatura ${vehicle.plate} e condutor ${driver.name}.`,
    };
  }
}

export const orderService = new OrderService();
