export type TaskType = 'daily' | 'weekly' | 'monthly' | 'goal';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'skipped';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  type: TaskType;
  status: TaskStatus;
  dueDate: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}
