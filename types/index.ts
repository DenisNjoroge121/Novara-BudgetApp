// types/index.ts (updated)
export interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: string;
  description: string;
  date: Date;
  createdAt: Date;
}

export interface Goal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: Date;
  description: string;
  createdAt: Date;
  isActive: boolean;
}

export interface Income {
  id: string;
  userId: string;
  amount: number;
  source: string;
  description: string;
  date: Date;
  createdAt: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  totalBalance: number;
  createdAt: Date;
}

export interface UserSettings {
  id: string;
  userId: string;
  type: string;
  amount: number;
  updatedAt: Date;
}

export interface RecurringExpense {
  id: string;
  userId: string;
  amount: number;
  category: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate?: Date; // Optional end date
  nextOccurrence: Date;
  isActive: boolean;
  createdAt: Date;
}