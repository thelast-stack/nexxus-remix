/**
 * Notifications — serviço transversal de notificações.
 *
 * Canal único: in-app, email, push.
 */

export type NotificationChannel = 'in_app' | 'email' | 'push' | 'sms';
export type NotificationPriority = 'baixa' | 'normal' | 'alta' | 'critica';

export interface Notification {
  id: string;
  userId: string;
  channel: NotificationChannel;
  priority: NotificationPriority;
  title: string;
  body: string;
  type: string; // alert, info, action_required, etc.
  linkedEntityType?: string;
  linkedEntityId?: string;
  actionUrl?: string;
  read: boolean;
  readAt?: string;
  createdAt: string;
  expiresAt?: string;
}

export const notificationService = {
  async send(notification: Omit<Notification, 'id' | 'read' | 'createdAt'>): Promise<Notification> {
    const n: Notification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    // Persistir em Firestore 'notifications'
    return n;
  },

  async getForUser(userId: string, unreadOnly = false): Promise<Notification[]> {
    return [];
  },

  async markAsRead(id: string, userId: string): Promise<void> {
    // Actualizar Firestore
  },

  async markAllAsRead(userId: string): Promise<void> {
    // Actualizar Firestore
  },
};

export default notificationService;
