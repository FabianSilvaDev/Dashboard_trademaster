export interface Review {
  id: string;
  userId: string;
  operationId: string;
  beforeImage?: string;
  duringImage?: string;
  afterImage?: string;
  whatWentWell?: string;
  whatWentWrong?: string;
  lessonsLearned?: string;
  emotionalState?: string;
  createdAt: string;
  updatedAt: string;
}
