export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  description?: string;
  baseCurrency: string;
  initialEquity: number;
  createdAt: string;
  updatedAt: string;
}
