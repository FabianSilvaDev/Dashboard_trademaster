export type OperationType = 'buy' | 'sell';
export type OperationStatus = 'open' | 'closed';

export interface Operation {
  id: string;
  userId: string;
  portfolioId: string;
  assetId: string;
  strategyId?: string;
  type: OperationType;
  market: string;
  strategy?: string;
  entryPrice: number;
  exitPrice?: number;
  stopLoss: number;
  takeProfit: number;
  riskPercent: number;
  positionSize: number;
  resultDollar: number;
  resultPercent: number;
  status: OperationStatus;
  entryDate: string;
  exitDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
