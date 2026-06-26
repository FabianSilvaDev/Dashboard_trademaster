export type NotificationType = 'alert' | 'reminder' | 'warning' | 'info';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}
