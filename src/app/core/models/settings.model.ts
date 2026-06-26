export interface Settings {
  id: string;
  userId: string;
  theme: 'light' | 'dark' | 'system';
  language: string;
  dateFormat: string;
  numberFormat: string;
  createdAt: string;
  updatedAt: string;
}
