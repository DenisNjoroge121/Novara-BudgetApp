// services/recurringExpenseService.ts (Supabase version)
import { supabase } from '@/lib/supabase';

export const addRecurringExpense = async (
  userId: string,
  amount: number,
  category: string,
  description: string,
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly',
  startDate: Date,
  endDate?: Date
) => {
  try {
    const { data, error } = await supabase
      .from('recurring_expenses')
      .insert([
        {
          user_id: userId,
          amount: amount,
          category: category,
          description: description,
          frequency: frequency,
          start_date: startDate.toISOString(),
          end_date: endDate ? endDate.toISOString() : null,
          next_occurrence: startDate.toISOString(),
          is_active: true,
          created_at: new Date().toISOString(),
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error('Add recurring expense error:', error);
    throw new Error(error.message || 'Failed to add recurring expense');
  }
};

export const getRecurringExpenses = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('recurring_expenses')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('next_occurrence', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error: any) {
    console.error('Get recurring expenses error:', error);
    return [];
  }
};

export const updateRecurringExpense = async (
  recurringExpenseId: string,
  updates: any
) => {
  try {
    const { data, error } = await supabase
      .from('recurring_expenses')
      .update(updates)
      .eq('id', recurringExpenseId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error('Update recurring expense error:', error);
    throw new Error(error.message || 'Failed to update recurring expense');
  }
};

export const deleteRecurringExpense = async (recurringExpenseId: string) => {
  try {
    const { error } = await supabase
      .from('recurring_expenses')
      .update({ is_active: false })
      .eq('id', recurringExpenseId);

    if (error) throw error;
  } catch (error: any) {
    console.error('Delete recurring expense error:', error);
    throw new Error(error.message || 'Failed to delete recurring expense');
  }
};

export const calculateNextOccurrence = (currentDate: Date, frequency: string): Date => {
  const nextDate = new Date(currentDate);
  
  switch (frequency) {
    case 'daily':
      nextDate.setDate(nextDate.getDate() + 1);
      break;
    case 'weekly':
      nextDate.setDate(nextDate.getDate() + 7);
      break;
    case 'monthly':
      nextDate.setMonth(nextDate.getMonth() + 1);
      break;
    case 'yearly':
      nextDate.setFullYear(nextDate.getFullYear() + 1);
      break;
    default:
      break;
  }
  
  return nextDate;
};

export const processDueRecurringExpenses = async (userId: string) => {
  try {
    const recurringExpenses = await getRecurringExpenses(userId);
    const today = new Date();
    
    for (const recurring of recurringExpenses) {
      const nextOccurrence = new Date(recurring.next_occurrence);
      
      // Check if the recurring expense is due
      if (nextOccurrence <= today) {
        // Check if it hasn't ended
        const endDate = recurring.end_date ? new Date(recurring.end_date) : null;
        if (!endDate || endDate >= today) {
          // Import expense service to create the actual expense
          const { addExpense } = await import('./expenseService');
          
          // Create the actual expense
          await addExpense(
            userId,
            recurring.amount,
            recurring.category,
            recurring.description,
            new Date()
          );
          
          // Calculate next occurrence
          const nextOccurrenceDate = calculateNextOccurrence(nextOccurrence, recurring.frequency);
          
          // Update the recurring expense
          await updateRecurringExpense(recurring.id, {
            next_occurrence: nextOccurrenceDate.toISOString()
          });
        }
      }
    }
  } catch (error: any) {
    console.error('Process recurring expenses error:', error);
  }
};
