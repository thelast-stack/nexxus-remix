/**
 * NEXXUS DriverComplianceService
 * Tachograph Hours Regulation (Reg. CE 561/2006) & Safety Scoring
 */

import { Driver } from '../types';
import { db } from './storage';

export class DriverService {
  public async getDrivers(): Promise<Driver[]> {
    return db.getDrivers();
  }

  public async getDriverById(id: string): Promise<Driver | undefined> {
    const drivers = await db.getDrivers();
    return drivers.find((d) => d.id === id);
  }

  /**
   * Evaluates tachograph rules:
   * Maximum daily driving: 9.0h (can be extended to 10h twice a week)
   * Daily rest: minimum 11h
   */
  public checkCompliance(driver: Driver): {
    isCompliant: boolean;
    remainingHoursToday: number;
    violations: string[];
  } {
    const violations: string[] = [];
    const remainingHoursToday = Math.max(0, 9.0 - driver.drivingHoursToday);

    if (driver.drivingHoursToday >= 9.0) {
      violations.push('Limite diário de condução atingido (9h00). Descanso diário obrigatório.');
    }

    if (driver.drivingHoursWeekly >= 56.0) {
      violations.push('Limite semanal de condução atingido (56h00).');
    }

    const isCompliant = violations.length === 0 && driver.status !== 'bloqueado_horas';

    return {
      isCompliant,
      remainingHoursToday: Math.round(remainingHoursToday * 10) / 10,
      violations,
    };
  }

  public async recordSafetyEvent(driverId: string, penaltyPoints: number): Promise<Driver> {
    const driver = await this.getDriverById(driverId);
    if (!driver) throw new Error('Motorista não encontrado');

    driver.safetyScore = Math.max(40, driver.safetyScore - penaltyPoints);
    await db.saveDriver(driver);
    return driver;
  }

  public async recordRestPeriod(driverId: string, restHours: number): Promise<Driver> {
    const driver = await this.getDriverById(driverId);
    if (!driver) throw new Error('Motorista não encontrado');

    driver.restTimeHoursToday += restHours;
    if (restHours >= 9.0) {
      // Daily rest resets daily driving hours (Reg CE 561/2006)
      driver.drivingHoursToday = 0;
      driver.status = 'disponivel';
    }
    await db.saveDriver(driver);
    return driver;
  }

  public async unblockDriver(driverId: string, reason?: string): Promise<Driver> {
    const driver = await this.getDriverById(driverId);
    if (!driver) throw new Error('Motorista não encontrado');

    driver.status = 'disponivel';
    driver.drivingHoursToday = 0;
    await db.saveDriver(driver);
    return driver;
  }

  public async registerDriver(data: Partial<Driver>): Promise<Driver> {
    const newDriver: Driver = {
      id: `drv-${Date.now()}`,
      name: data.name || 'Novo Condutor',
      licenseNumber: data.licenseNumber || 'PT-123456-C+E',
      tachographCardNumber: data.tachographCardNumber || `E-${Math.floor(100000000000 + Math.random() * 900000000000)}`,
      cardExpiryDate: data.cardExpiryDate || '2028-12-31',
      status: 'disponivel',
      drivingHoursToday: 0,
      drivingHoursWeekly: 0,
      restTimeHoursToday: 11,
      safetyScore: 100,
    };
    return db.saveDriver(newDriver);
  }
}

export const driverService = new DriverService();
