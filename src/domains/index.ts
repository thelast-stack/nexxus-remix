/**
 * Registry dos 19 domínios funcionais do Mapa Mestre v2.4.
 *
 * Cada domínio publica uma DomainInterface em src/domains/<code>/index.ts.
 * Este registry agrega-as para lookup por código e geração de dashboards.
 */

import type { DomainInterface } from '../shared/types/domain';
import type { DomainCode } from '../shared/auth/permissions';

import { CORE_DOMAIN } from './core';
import { CRM_DOMAIN } from './crm';
import { TMS_DOMAIN } from './tms';
import { WMS_DOMAIN } from './wms';
import { CMMS_DOMAIN } from './cmms';
import { FLEET_DOMAIN } from './fleet';
import { FUEL_DOMAIN } from './fuel';
import { PROC_DOMAIN } from './procurement';
import { FMS_DOMAIN } from './fms';
import { HRMS_DOMAIN } from './hrms';
import { HSE_DOMAIN } from './hse';
import { QMS_DOMAIN } from './qms';
import { EAM_DOMAIN } from './eam';
import { PROJECTS_DOMAIN } from './projects';
import { LEGAL_DOMAIN } from './legal';
import { INS_DOMAIN } from './ins';
import { DMS_DOMAIN } from './dms';
import { BI_DOMAIN } from './bi';
import { CTRL_DOMAIN } from './ctrl';

export const DOMAIN_REGISTRY: Record<DomainCode, DomainInterface> = {
  CORE: CORE_DOMAIN,
  CRM: CRM_DOMAIN,
  TMS: TMS_DOMAIN,
  WMS: WMS_DOMAIN,
  CMMS: CMMS_DOMAIN,
  FLEET: FLEET_DOMAIN,
  FUEL: FUEL_DOMAIN,
  PROC: PROC_DOMAIN,
  FMS: FMS_DOMAIN,
  HRMS: HRMS_DOMAIN,
  HSE: HSE_DOMAIN,
  QMS: QMS_DOMAIN,
  EAM: EAM_DOMAIN,
  PROJECTS: PROJECTS_DOMAIN,
  LEGAL: LEGAL_DOMAIN,
  INS: INS_DOMAIN,
  DMS: DMS_DOMAIN,
  BI: BI_DOMAIN,
  CTRL: CTRL_DOMAIN,
};

export function getDomain(code: DomainCode): DomainInterface {
  return DOMAIN_REGISTRY[code];
}

export function listDomains(): DomainInterface[] {
  return Object.values(DOMAIN_REGISTRY);
}

export function listDomainsByStatus(status: DomainInterface['status']): DomainInterface[] {
  return listDomains().filter((d) => d.status === status);
}

export function listDomainsByPhase(phase: 0 | 1 | 2 | 3 | 4): DomainInterface[] {
  return listDomains().filter((d) => d.migrationPhase === phase);
}
