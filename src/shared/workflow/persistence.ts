/**
 * Workflow persistence service — CRUD para instâncias de processo.
 */

import { eq, and, desc } from 'drizzle-orm';
import { db } from '../../db';
import { processInstances } from './schema';
import type { ProcessInstance } from './engine';
import { getProcessDefinition } from './definitions';
import { executeTransition } from './engine';

export async function createProcessInstance(input: {
  processCode: string;
  entityType: string;
  entityId: string;
  initiatedBy: string;
  initiatedByRole: string;
  data?: Record<string, unknown>;
}): Promise<ProcessInstance | null> {
  const def = getProcessDefinition(input.processCode);
  if (!def) return null;

  const instance: ProcessInstance = {
    id: '', // será gerado pelo DB
    processCode: input.processCode,
    entityType: input.entityType,
    entityId: input.entityId,
    currentState: def.initialState,
    data: input.data || {},
    history: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const [record] = await db
    .insert(processInstances)
    .values({
      processCode: input.processCode,
      entityType: input.entityType,
      entityId: input.entityId,
      currentState: def.initialState,
      data: input.data || {},
      history: [],
      initiatedBy: input.initiatedBy,
      initiatedByRole: input.initiatedByRole,
      status: 'active',
    })
    .returning();

  instance.id = record.id;
  return instance;
}

export async function getProcessInstance(id: string): Promise<ProcessInstance | null> {
  const [record] = await db
    .select()
    .from(processInstances)
    .where(eq(processInstances.id, id))
    .limit(1);

  if (!record) return null;

  return {
    id: record.id,
    processCode: record.processCode,
    entityType: record.entityType,
    entityId: record.entityId,
    currentState: record.currentState,
    data: (record.data as Record<string, unknown>) || {},
    history: (record.history as ProcessInstance['history']) || [],
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export async function getInstancesByEntity(
  entityType: string,
  entityId: string
): Promise<ProcessInstance[]> {
  const records = await db
    .select()
    .from(processInstances)
    .where(
      and(
        eq(processInstances.entityType, entityType),
        eq(processInstances.entityId, entityId)
      )
    )
    .orderBy(desc(processInstances.createdAt));

  return records.map((r) => ({
    id: r.id,
    processCode: r.processCode,
    entityType: r.entityType,
    entityId: r.entityId,
    currentState: r.currentState,
    data: (r.data as Record<string, unknown>) || {},
    history: (r.history as ProcessInstance['history']) || [],
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function transitionProcessInstance(
  instanceId: string,
  action: string,
  user: { uid: string; role: string },
  evidence?: string[],
  reason?: string
): Promise<ProcessInstance | null> {
  const instance = await getProcessInstance(instanceId);
  if (!instance) return null;

  const def = getProcessDefinition(instance.processCode);
  if (!def) return null;

  const result = await executeTransition(
    def,
    instance,
    action,
    user as { uid: string; role: any },
    evidence,
    reason
  );

  if (!result.success) {
    throw new Error(result.error);
  }

  // Persistir actualização
  await db
    .update(processInstances)
    .set({
      currentState: result.instance.currentState,
      history: result.instance.history,
      data: result.instance.data,
      updatedAt: new Date(),
      status: def.terminalStates.includes(result.instance.currentState) ? 'completed' : 'active',
      completedAt: def.terminalStates.includes(result.instance.currentState) ? new Date() : null,
    })
    .where(eq(processInstances.id, instanceId));

  return result.instance;
}
