/**
 * Notification Service
 *
 * Handles user notifications and alerts.
 */

import type { INotificationService } from './types';

export type NotificationLevel = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  level: NotificationLevel;
  message: string;
  timestamp: Date;
}

export class NotificationService implements INotificationService {
  private notifications: Notification[] = [];
  private listeners: ((notification: Notification) => void)[] = [];

  success(message: string): void {
    this.notify('success', message);
  }

  error(message: string): void {
    this.notify('error', message);
  }

  warning(message: string): void {
    this.notify('warning', message);
  }

  info(message: string): void {
    this.notify('info', message);
  }

  /**
   * Subscribe to notifications
   * @returns Unsubscribe function
   */
  subscribe(callback: (notification: Notification) => void): () => void {
    this.listeners.push(callback);
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  /**
   * Get all notifications
   */
  getNotifications(): Notification[] {
    return [...this.notifications];
  }

  /**
   * Clear all notifications
   */
  clear(): void {
    this.notifications = [];
  }

  private notify(level: NotificationLevel, message: string): void {
    const notification: Notification = {
      id: crypto.randomUUID(),
      level,
      message,
      timestamp: new Date(),
    };

    this.notifications.push(notification);

    // Notify all listeners
    this.listeners.forEach((listener) => listener(notification));

    // Auto-remove after 5 seconds
    setTimeout(() => {
      const index = this.notifications.indexOf(notification);
      if (index > -1) {
        this.notifications.splice(index, 1);
      }
    }, 5000);
  }
}
