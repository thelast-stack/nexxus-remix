/**
 * NEXXUS HR & Payroll Service
 * Driver attendance, overtime calculation, meal allowances, and monthly payroll processing
 */

import { Driver, DriverAttendanceRecord, DriverPayrollRecord } from '../types';
import { db } from './storage';

/**
 * Tabela Oficial de IRT Grupo A — Lei n.º 12/23 de Angola (LGT)
 * Escalões progressivos para cálculo de retenção na fonte sobre o rendimento do trabalho por conta de outrem
 */
export function calculateAngolaIrtLei12_23(coletavel: number): number {
  if (coletavel <= 100000) return 0;
  if (coletavel <= 150000) return Math.round((coletavel - 100000) * 0.13);
  if (coletavel <= 200000) return Math.round(6500 + (coletavel - 150000) * 0.16);
  if (coletavel <= 300000) return Math.round(14500 + (coletavel - 200000) * 0.18);
  if (coletavel <= 500000) return Math.round(32500 + (coletavel - 300000) * 0.19);
  if (coletavel <= 1000000) return Math.round(70500 + (coletavel - 500000) * 0.20);
  if (coletavel <= 1500000) return Math.round(170500 + (coletavel - 1000000) * 0.21);
  if (coletavel <= 2000000) return Math.round(275500 + (coletavel - 1500000) * 0.22);
  if (coletavel <= 5000000) return Math.round(385500 + (coletavel - 2000000) * 0.23);
  if (coletavel <= 10000000) return Math.round(1075500 + (coletavel - 5000000) * 0.24);
  return Math.round(2275500 + (coletavel - 10000000) * 0.25);
}

/**
 * Cálculo de Fecho de Contas e Rescisão Contratual segundo a Lei Geral do Trabalho n.º 12/23 de Angola
 */
export interface TerminationCalculationResult {
  vacationPay: number;
  vacationBonus: number;
  christmasBonus: number;
  severancePay: number;
  totalSettlement: number;
  severanceExplanation: string;
  hasVacationRights: boolean;
  hasChristmasRights: boolean;
}

export function calculateTerminationLgt(
  baseSalary: number,
  yearsOfService: number,
  reason: 'JUSTA_CAUSA' | 'DEMISSAO' | 'ABANDONO'
): TerminationCalculationResult {
  const monthsWorkedInCurrentYear = 8; // Média proporcional para simulação
  const proportionalFactor = monthsWorkedInCurrentYear / 12;

  // Direitos adquiridos: Férias + Subsídio de Férias (50% do salário base ou proporcional)
  const vacationPay = Math.round(baseSalary * proportionalFactor);
  const vacationBonus = Math.round((baseSalary * 0.5) * proportionalFactor);

  if (reason === 'JUSTA_CAUSA') {
    // Iniciativa do empregador sem culpa do trabalhador: Férias proporcionais + Natal + 1 mês por cada ano de serviço
    const christmasBonus = Math.round(baseSalary * proportionalFactor);
    const severancePay = Math.round(baseSalary * Math.max(1, yearsOfService));
    return {
      vacationPay,
      vacationBonus,
      christmasBonus,
      severancePay,
      totalSettlement: vacationPay + vacationBonus + christmasBonus + severancePay,
      severanceExplanation: `${severancePay.toLocaleString('pt-AO')} Kz (1 Mês de Salário Base por Ano de Serviço — Art.º 236.º LGT 12/23)`,
      hasVacationRights: true,
      hasChristmasRights: true,
    };
  } else if (reason === 'DEMISSAO') {
    // Despedimento voluntário / Demissão por iniciativa do trabalhador
    const christmasBonus = Math.round(baseSalary * proportionalFactor);
    return {
      vacationPay,
      vacationBonus,
      christmasBonus,
      severancePay: 0,
      totalSettlement: vacationPay + vacationBonus + christmasBonus,
      severanceExplanation: '0 Kz (Sem direito a indemnização por cessação voluntária)',
      hasVacationRights: true,
      hasChristmasRights: true,
    };
  } else {
    // Abandono do posto de trabalho
    return {
      vacationPay,
      vacationBonus: 0,
      christmasBonus: 0,
      severancePay: 0,
      totalSettlement: vacationPay,
      severanceExplanation: '0 Kz (Perda de direitos indemnizatórios e subsídios por abandono não justificado)',
      hasVacationRights: true,
      hasChristmasRights: false,
    };
  }
}

export class HRService {
  public async getDrivers(): Promise<Driver[]> {
    return db.getDrivers();
  }

  public async getAttendance(): Promise<DriverAttendanceRecord[]> {
    return db.getAttendance();
  }

  public async getAttendanceRecords(): Promise<DriverAttendanceRecord[]> {
    return db.getAttendance();
  }

  public async recordAttendance(entry: Omit<DriverAttendanceRecord, 'id'>): Promise<DriverAttendanceRecord> {
    const record: DriverAttendanceRecord = {
      ...entry,
      id: `att-${Date.now()}`,
    };
    await db.saveAttendance(record);
    return record;
  }

  public async recordDailyAttendance(entry: Omit<DriverAttendanceRecord, 'id'>): Promise<DriverAttendanceRecord> {
    return this.recordAttendance(entry);
  }

  public async getPayrolls(): Promise<DriverPayrollRecord[]> {
    return db.getPayrolls();
  }

  public async calculatePayrollForDriver(driver: Driver, month: string): Promise<DriverPayrollRecord> {
    const baseSalary = driver.baseSalaryEur || 450000.0;
    const mealAllowance = driver.monthlyMealAllowanceEur || 85000.0;
    const isInternational = driver.contractType === 'Internacional TIR' || driver.assignedVehicleId === 'veh-02';
    const diemInternational = isInternational ? 220000.0 : 60000.0;

    // Horas extras acumuladas
    const overtimeHours = driver.overtimeHoursAccumulated || (driver.drivingHoursWeekly > 35 ? Math.round((driver.drivingHoursWeekly - 35) * 1.5 * 10) / 10 : 8.0);
    const hourlyRate = baseSalary / 160.0;
    const overtimeAmount = Math.round(overtimeHours * (hourlyRate * 1.5));

    // Horas noturnas
    const nightWorkHours = driver.nightHoursAccumulated || 10.0;
    const nightWorkAmount = Math.round(nightWorkHours * (hourlyRate * 0.25));

    // Eco bonus se score > 90
    const ecoBonus = driver.safetyScore >= 95 ? 60000.0 : driver.safetyScore >= 90 ? 45000.0 : 25000.0;

    // Componentes tributáveis vs isentas segundo a legislação laboral angolana
    const totalExtras = overtimeAmount + nightWorkAmount + ecoBonus;
    
    // INSS Trabalhador (3% sobre o Salário Base)
    const socialSecurityTax = Math.round(baseSalary * 0.03);
    // INSS Patronal Empresa (8% sobre o Salário Base)
    const inssPatronal = Math.round(baseSalary * 0.08);

    // Matéria Coletável para IRT Grupo A: (Base + Extras/Prémios) deduzido do INSS 3%
    const materiaColetavelIrt = Math.max(0, (baseSalary + totalExtras) - socialSecurityTax);
    
    // Retenção na fonte de IRT pela tabela progressiva oficial da Lei n.º 12/23
    const irsWithholdingTax = calculateAngolaIrtLei12_23(materiaColetavelIrt);

    const grossTotal = Math.round(baseSalary + mealAllowance + diemInternational + totalExtras);
    // Salário Líquido a Transferir
    const netTotal = Math.round(grossTotal - socialSecurityTax - irsWithholdingTax);

    return {
      id: `pay-${driver.id}-${month.replace(/\s+/g, '-').toLowerCase()}`,
      driverId: driver.id,
      driverName: driver.name,
      month,
      baseSalaryEur: baseSalary,
      mealAllowanceEur: mealAllowance,
      diemInternationalEur: diemInternational,
      overtimeHours,
      overtimeAmountEur: overtimeAmount,
      nightWorkHours,
      nightWorkAmountEur: nightWorkAmount,
      ecoBonusEur: ecoBonus,
      grossTotalEur: grossTotal,
      socialSecurityTaxEur: socialSecurityTax,
      irsWithholdingTaxEur: irsWithholdingTax,
      netTotalEur: netTotal,
      status: 'PROCESSADO',
      paymentDate: new Date().toISOString().slice(0, 10),
    };
  }

  public async processFullMonthPayroll(month: string): Promise<DriverPayrollRecord[]> {
    const drivers = await db.getDrivers();
    const records: DriverPayrollRecord[] = [];

    for (const drv of drivers) {
      const rec = await this.calculatePayrollForDriver(drv, month);
      await db.savePayroll(rec);
      records.push(rec);
    }

    return records;
  }

  public async processMonthlyPayrolls(month: string): Promise<DriverPayrollRecord[]> {
    return this.processFullMonthPayroll(month);
  }

  public async markPayrollPaid(payrollId: string): Promise<DriverPayrollRecord> {
    const records = await db.getPayrolls();
    const item = records.find((p) => p.id === payrollId);
    if (!item) throw new Error('Recibo de vencimento não encontrado');
    item.status = 'PAGO';
    item.paymentDate = new Date().toISOString().slice(0, 10);
    await db.savePayroll(item);
    return item;
  }

  public async getHRMetrics() {
    const drivers = await db.getDrivers();
    const attendance = await db.getAttendance();
    const payrolls = await db.getPayrolls();

    const totalDrivers = drivers.length;
    const activeOnRoad = drivers.filter((d) => d.status === 'em_viagem').length;
    const onRestOrLeave = drivers.filter((d) => d.status === 'em_pausa' || d.status === 'bloqueado_horas').length;
    const totalPayrollGross = payrolls.reduce((acc, p) => acc + p.grossTotalEur, 0);
    const totalOvertimeHours = payrolls.reduce((acc, p) => acc + p.overtimeHours, 0);

    return {
      totalDrivers,
      activeOnRoad,
      onRestOrLeave,
      totalPayrollGross,
      totalOvertimeHours,
      averageComplianceScore: Math.round(drivers.reduce((acc, d) => acc + d.safetyScore, 0) / (totalDrivers || 1)),
    };
  }

  /**
   * Gerador de Lote Bancário BAI (Formato PS2 / Código 0040)
   */
  public generateBaiBatch(payrolls: DriverPayrollRecord[]): string {
    const header = `00;BAI;NEXXUS LOGISTICA;5417088921;${new Date().toISOString().slice(0, 10).replace(/-/g, '')};0040\n`;
    const lines = payrolls.map((p, idx) => {
      const iban = `AO0600400000${(10000000000 + idx).toString().slice(0, 15)}01`;
      return `01;${iban};${p.driverName.padEnd(30, ' ')};${p.netTotalEur.toFixed(2)};AOA;SALARIO_${p.month.replace(/\s+/g, '_')}`;
    }).join('\n');
    return header + lines;
  }

  /**
   * Gerador de Lote Bancário BFA (Formato TXT / Código 0006)
   */
  public generateBfaBatch(payrolls: DriverPayrollRecord[]): string {
    const header = `H;0006;NEXXUS_TRANSPORTE;AO06000600009876543210101;${payrolls.length}\n`;
    const lines = payrolls.map((p, idx) => {
      const iban = `AO0600060000${(20000000000 + idx).toString().slice(0, 15)}01`;
      return `D;${iban};${p.driverName};${Math.round(p.netTotalEur)};ORDEM_SALARIO`;
    }).join('\n');
    return header + lines;
  }

  /**
   * Gerador de Lote Bancário BIC / Keve (Formato CSV / Código 0055)
   */
  public generateBicBatch(payrolls: DriverPayrollRecord[]): string {
    const header = `IBAN_ORIGEM,IBAN_DESTINO,BENEFICIARIO,VALOR_KWANZAS,DESCRICAO,DATA\n`;
    const lines = payrolls.map((p, idx) => {
      const iban = `AO0600550000${(30000000000 + idx).toString().slice(0, 15)}01`;
      return `AO06005500001122334455601,${iban},"${p.driverName}",${p.netTotalEur},"Vencimento Mensal ${p.month}",${p.paymentDate}`;
    }).join('\n');
    return header + lines;
  }
}

export const hrService = new HRService();
