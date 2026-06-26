export interface Strategy {
  id: string;
  userId: string;
  name: string;
  description?: string;
  category?: string;
  rules?: string;
  createdAt: string;
  updatedAt: string;
}
