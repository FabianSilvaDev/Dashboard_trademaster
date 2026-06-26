export type AssetType = 'stock' | 'forex' | 'crypto' | 'etf' | 'commodity' | 'future';
export type UserRole = 'admin' | 'trader' | 'viewer';
export type RiskProfile = 'conservative' | 'moderate' | 'aggressive';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  broker?: string;
  baseCurrency: string;
  riskProfile: RiskProfile;
  timezone: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}
