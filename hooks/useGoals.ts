import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

// Helper function to calculate monthly savings needed
const calculateMonthlySavings = (targetAmount: number, deadline: Date): number => {
  const today = new Date();
  const monthsLeft = (deadline.getFullYear() - today.getFullYear()) * 12 + 
                     (deadline.getMonth() - today.getMonth());
  
  // If deadline has passed or is this month, suggest saving the full amount
  if (monthsLeft <= 0) {
    return targetAmount;
  }
  
  // Avoid division by zero
  if (monthsLeft <= 0) return targetAmount;
  
  return parseFloat((targetAmount / monthsLeft).toFixed(2));
};

export const useGoals = (userId: string | null) => {
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      loadGoals(userId);
    } else {
      setGoals([]);
      setLoading(false);
    }
  }, [userId]);

  const loadGoals = async (uid: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Process the data to ensure dates are proper Date objects
      const processedGoals = (data || []).map(goal => ({
        ...goal,
        deadline: typeof goal.deadline === 'string' 
          ? new Date(goal.deadline) 
          : goal.deadline
      }));
      
      setGoals(processedGoals);
    } catch (error) {
      console.error('Error loading goals:', error);
      setGoals([]);
    } finally {
      setLoading(false);
    }
  };

  const addNewGoal = async (
    name: string,
    targetAmount: number,
    deadline: Date,
    description: string = '',
    createAsExpense: boolean = false
  ) => {
    if (!userId) {
      throw new Error('User not authenticated');
    }

    try {
      // Calculate monthly savings needed
      const monthlySavings = calculateMonthlySavings(targetAmount, deadline);
      
      const goalData = {
        user_id: userId,
        name: name.trim(),
        target_amount: targetAmount,
        current_amount: 0,
        deadline: deadline.toISOString().split('T')[0],
        description: description.trim(),
        monthly_savings: monthlySavings,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      const { data: goal, error: insertError } = await supabase
        .from('goals')
        .insert([goalData])
        .select()
        .single();

      if (insertError) throw insertError;
      
      // Optionally create savings expense
      let expenseData = null;
      if (createAsExpense && monthlySavings > 0) {
        try {
          expenseData = await createSavingsExpense(userId, name, monthlySavings, goal.id);
        } catch (expenseError) {
          console.warn('Could not create savings expense:', expenseError);
        }
      }
      
      await loadGoals(userId);
      return { ...goal, monthly_savings: monthlySavings, expense: expenseData };
    } catch (error: any) {
      console.error('Error adding goal:', error);
      throw new Error(error.message || 'Failed to add goal');
    }
  };

  const createSavingsExpense = async (
    userId: string,
    goalName: string,
    amount: number,
    goalId: string
  ) => {
    try {
      const { data, error } = await supabase
        .from('expenses')
        .insert([
          {
            user_id: userId,
            amount: amount,
            category: 'savings',
            description: `Savings for: ${goalName}`,
            date: new Date().toISOString().split('T')[0],
            created_at: new Date().toISOString(),
            is_recurring: true,
          }
        ])
        .select()
        .single();

      if (error) throw error;
      
      // Update goal with expense reference
      await supabase
        .from('goals')
        .update({ 
          savings_expense_id: data.id,
          updated_at: new Date().toISOString()
        })
        .eq('id', goalId)
        .eq('user_id', userId);
      
      return data;
    } catch (error: any) {
      console.error('Error creating savings expense:', error);
      throw error;
    }
  };

  const removeGoal = async (goalId: string) => {
    if (!userId) {
      throw new Error('User not authenticated');
    }

    try {
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', goalId)
        .eq('user_id', userId);

      if (error) throw error;
      await loadGoals(userId);
    } catch (error: any) {
      console.error('Error deleting goal:', error);
      throw new Error(error.message || 'Failed to delete goal');
    }
  };

  const updateGoalProgress = async (goalId: string, amount: number) => {
    if (!userId) {
      throw new Error('User not authenticated');
    }

    try {
      const { data, error } = await supabase
        .from('goals')
        .update({ 
          current_amount: amount,
          updated_at: new Date().toISOString()
        })
        .eq('id', goalId)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;
      await loadGoals(userId);
      return data;
    } catch (error: any) {
      console.error('Error updating goal progress:', error);
      throw new Error(error.message || 'Failed to update goal progress');
    }
  };

  // Recalculate monthly savings when needed
  const recalculateMonthlySavings = async (goalId: string) => {
    if (!userId) {
      throw new Error('User not authenticated');
    }

    try {
      // Get the goal details
      const { data: goal, error: fetchError } = await supabase
        .from('goals')
        .select('target_amount, deadline')
        .eq('id', goalId)
        .eq('user_id', userId)
        .single();

      if (fetchError) throw fetchError;

      // Calculate new monthly savings
      const monthlySavings = calculateMonthlySavings(
        goal.target_amount, 
        new Date(goal.deadline)
      );

      // Update the goal with new monthly savings
      const { data, error: updateError } = await supabase
        .from('goals')
        .update({ 
          monthly_savings: monthlySavings,
          updated_at: new Date().toISOString()
        })
        .eq('id', goalId)
        .eq('user_id', userId)
        .select()
        .single();

      if (updateError) throw updateError;
      await loadGoals(userId);
      return data;
    } catch (error: any) {
      console.error('Error recalculating monthly savings:', error);
      throw new Error(error.message || 'Failed to recalculate monthly savings');
    }
  };

  // MARK SAVINGS AS COMPLETED FUNCTION (Fixed name)
  const markSavingsAsCompleted = async (goalId: string, goalName: string, amount: number) => {
    if (!userId) {
      throw new Error('User not authenticated');
    }

    try {
      // Create an expense record for the completed savings
      const { data, error } = await supabase
        .from('expenses')
        .insert([
          {
            user_id: userId,
            amount: amount,
            category: 'savings',
            description: `Saved for: ${goalName} ✓`,
            date: new Date().toISOString().split('T')[0],
            created_at: new Date().toISOString(),
          }
        ])
        .select()
        .single();

      if (error) throw error;
      
      // Update goal progress
      await updateGoalProgress(goalId, (await getCurrentAmount(goalId)) + amount);
      
      return data;
    } catch (error: any) {
      console.error('Error marking savings as completed:', error);
      throw new Error(error.message || 'Failed to mark savings as completed');
    }
  };

  // Helper function to get current amount for a goal
  const getCurrentAmount = async (goalId: string) => {
    if (!userId) return 0;
    
    try {
      const { data, error } = await supabase
        .from('goals')
        .select('current_amount')
        .eq('id', goalId)
        .eq('user_id', userId)
        .single();
      
      if (error) throw error;
      return data.current_amount || 0;
    } catch (error) {
      return 0;
    }
  };

  return { 
    goals, 
    loading,
    addNewGoal, 
    removeGoal, 
    updateGoalProgress,
    recalculateMonthlySavings,
    markSavingsAsCompleted, // Make sure this matches exactly
    refreshGoals: () => userId && loadGoals(userId) 
  };
};
