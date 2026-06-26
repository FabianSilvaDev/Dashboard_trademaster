export type CalendarEventType = 'earnings' | 'economic' | 'reminder' | 'personal';

export interface CalendarEvent {
  id: string;
  userId: string;
  title: string;
  description?: string;
  type: CalendarEventType;
  startDate: string;
  endDate?: string;
  symbol?: string;
  createdAt: string;
  updatedAt: string;
}
