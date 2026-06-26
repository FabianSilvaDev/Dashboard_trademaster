import { AssetType } from './user.model';

export type MarketType = 'spot' | 'margin' | 'futures' | 'options';

export interface Asset {
  id: string;
  portfolioId: string;
  symbol: string;
  name: string;
  type: AssetType;
  market: MarketType;
  currency: string;
  currentPrice: number;
  quantity: number;
  avgEntryPrice: number;
  createdAt: string;
  updatedAt: string;
}
