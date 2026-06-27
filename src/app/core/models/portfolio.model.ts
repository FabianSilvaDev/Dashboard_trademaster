export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  description?: string;
  baseCurrency: string;
  initialEquity: number;
  portfolioValue?: number;
  createdAt: string;
  updatedAt: string;
}
