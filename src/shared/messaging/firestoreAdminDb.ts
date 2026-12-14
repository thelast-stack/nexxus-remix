/**
 * Helper para obter instância Firestore Admin.
 * Separado de firestoreMessages.ts para evitar duplicação.
 */

import { getApps, initializeApp, getApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import firebaseConfig from '../../../firebase-applet-config.json';

let dbInstance: ReturnType<typeof getFirestore> | null = null;

export function getAdminDb() {
  if (dbInstance) return dbInstance;

  const appName = 'nexxus-admin-firestore';
  const existing = getApps().find((a) => a.name === appName);
  const app = existing ?? initializeApp(
    { projectId: firebaseConfig.projectId },
    appName
  );
  dbInstance = getFirestore(app);
  return dbInstance;
}
