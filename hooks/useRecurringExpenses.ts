// hooks/useRecurringExpenses.ts (Supabase version)
import * as recurringExpenseService from '@/services/recurringExpenseService';
import { useEffect, useState } from 'react';

export const useRecurringExpenses = (userId: string | null) => {
  const [recurringExpenses, setRecurringExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      loadRecurringExpenses(userId);
    } else {
      setRecurringExpenses([]);
      setLoading(false);
    }
  }, [userId]);

  const loadRecurringExpenses = async (uid: string) => {
    try {
      const data = await recurringExpenseService.getRecurringExpenses(uid);
      setRecurringExpenses(data);
    } catch (error) {
      console.error('Error loading recurring expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const addRecurringExpense = async (
    amount: number,
    category: string,
    description: string,
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly',
    startDate: Date,
    endDate?: Date
  ) => {
    if (!userId) throw new Error('User not authenticated');
    
    try {
      const data = await recurringExpenseService.addRecurringExpense(
        userId,
        amount,
        category,
        description,
        frequency,
        startDate,
        endDate
      );
      await loadRecurringExpenses(userId);
      return data;
    } catch (error) {
      console.error('Error adding recurring expense:', error);
      throw error;
    }
  };

  const removeRecurringExpense = async (recurringExpenseId: string) => {
    try {
      await recurringExpenseService.deleteRecurringExpense(recurringExpenseId);
      await loadRecurringExpenses(userId!);
    } catch (error) {
      console.error('Error deleting recurring expense:', error);
      throw error;
    }
  };

  const updateRecurringExpense = async (
    recurringExpenseId: string,
    updates: any
  ) => {
    try {
      await recurringExpenseService.updateRecurringExpense(recurringExpenseId, updates);
      await loadRecurringExpenses(userId!);
    } catch (error) {
      console.error('Error updating recurring expense:', error);
      throw error;
    }
  };

  const processDueExpenses = async () => {
    if (userId) {
      await recurringExpenseService.processDueRecurringExpenses(userId);
      await loadRecurringExpenses(userId);
    }
  };

  return { 
    recurringExpenses, 
    loading,
    addRecurringExpense, 
    removeRecurringExpense,
    updateRecurringExpense,
    processDueExpenses,
    refreshRecurringExpenses: () => userId && loadRecurringExpenses(userId)
  };
};
