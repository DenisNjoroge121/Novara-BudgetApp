// services/expenseService.ts (fixed version)
import { supabase } from '@/lib/supabase';

export const addExpense = async (
  userId: string, // Make sure userId is required
  amount: number,
  category: string,
  description: string,
  date: Date = new Date()
) => {
  try {
    // Validate that userId exists
    if (!userId || userId === 'undefined') {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase
      .from('expenses')
      .insert([
        {
          user_id: userId, // Use the provided userId
          amount: amount,
          category: category,
          description: description,
          date: date.toISOString().split('T')[0], // Format as YYYY-MM-DD
          created_at: new Date().toISOString(),
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error('Add expense error:', error);
    throw new Error(error.message || 'Failed to add expense');
  }
};

export const getExpenses = async (userId: string) => {
  try {
    // Validate that userId exists
    if (!userId) {
      console.log('No user ID provided for getExpenses');
      return [];
    }

    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error: any) {
    console.error('Get expenses error:', error);
    return [];
  }
};

export const getExpensesByMonth = async (userId: string, year: number, month: number) => {
  try {
    const startDate = new Date(year, month, 1).toISOString();
    const endDate = new Date(year, month + 1, 0, 23, 59, 59).toISOString();

    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', userId)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error: any) {
    console.error('Get monthly expenses error:', error);
    return [];
  }
};

export const deleteExpense = async (expenseId: string) => {
  try {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', expenseId);

    if (error) throw error;
  } catch (error: any) {
    console.error('Delete expense error:', error);
    throw new Error(error.message || 'Failed to delete expense');
  }
};

export const updateExpense = async (
  expenseId: string,
  updates: any
) => {
  try {
    const { data, error } = await supabase
      .from('expenses')
      .update(updates)
      .eq('id', expenseId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error('Update expense error:', error);
    throw new Error(error.message || 'Failed to update expense');
  }
};

export const getTotalExpenses = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('expenses')
      .select('amount')
      .eq('user_id', userId);

    if (error) throw error;
    
    const total = data?.reduce((sum: number, expense: any) => sum + expense.amount, 0) || 0;
    return total;
  } catch (error: any) {
    console.error('Get total expenses error:', error);
    return 0;
  }
};

export const getExpensesByCategory = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('expenses')
      .select('category, amount')
      .eq('user_id', userId);

    if (error) throw error;

    const categoryTotals: Record<string, number> = {};
    data?.forEach((expense: any) => {
      if (categoryTotals[expense.category]) {
        categoryTotals[expense.category] += expense.amount;
      } else {
        categoryTotals[expense.category] = expense.amount;
      }
    });

    return categoryTotals;
  } catch (error: any) {
    console.error('Get expenses by category error:', error);
    return {};
  }
};
