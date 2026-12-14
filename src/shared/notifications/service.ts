/**
 * Notifications — serviço transversal de notificações.
 * Canal unificado: in-app, email, push.
 */
import { dbFirestore } from '../firebase';
import { collection, doc, setDoc, query, where, onSnapshot, orderBy } from 'firebase/firestore';

export type NotificationChannel = 'in_app' | 'email' | 'push' | 'sms';
export type NotificationPriority = 'baixa' | 'normal' | 'alta' | 'critica';

export interface Notification {
  id: string;
  userId: string;
  channel: NotificationChannel;
  priority: NotificationPriority;
  title: string;
  body: string;
  /** Origem: domínio que gerou a notificação. */
  sourceDomain: string;
  /** Entidade ligada (opcional). */
  linkedEntityType?: string;
  linkedEntityId?: string;
  /** Acção sugerida (opcional). */
  actionLabel?: string;
  actionUrl?: string;
  read: boolean;
  createdAt: string;
  readAt?: string;
}

class NotificationService {
  private notifications: Notification[] = [];
  private listeners = new Set<() => void>();
  private initialized = false;

  constructor() {
    this.init().catch(() => {});
  }

  private async init() {
    if (this.initialized) return;
    this.initialized = true;
    try {
      onSnapshot(
        query(collection(dbFirestore, 'notifications'), orderBy('createdAt', 'desc')),
        (snap) => {
          this.notifications = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Notification);
          this.listeners.forEach((cb) => cb());
        }
      );
    } catch {}
  }

  subscribe(cb: () => void) { this.listeners.add(cb); return () => this.listeners.delete(cb); }

  getByUser(userId: string): Notification[] {
    return this.notifications.filter((n) => n.userId === userId);
  }

  getUnreadCount(userId: string): number {
    return this.notifications.filter((n) => n.userId === userId && !n.read).length;
  }

  async send(params: Omit<Notification, 'id' | 'read' | 'createdAt'>): Promise<Notification> {
    const notif: Notification = {
      ...params,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(dbFirestore, 'notifications', notif.id), JSON.parse(JSON.stringify(notif)));
    return notif;
  }

  async markAsRead(id: string): Promise<void> {
    await setDoc(doc(dbFirestore, 'notifications', id), { read: true, readAt: new Date().toISOString() }, { merge: true });
  }

  async markAllAsRead(userId: string): Promise<void> {
    const userNotifs = this.getByUser(userId).filter((n) => !n.read);
    for (const n of userNotifs) {
      await this.markAsRead(n.id);
    }
  }
}

export const notificationService = new NotificationService();
