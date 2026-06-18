// Complete rewrite of useExpenses hook
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

export const useExpenses = (userId: string | null) => {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadExpenses = async (uid: string) => {
    try {
      if (!uid) {
        setExpenses([]);
        return;
      }

      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('user_id', uid)
        .order('date', { ascending: false });

      if (error) throw error;
      setExpenses(data || []);
    } catch (error) {
      console.error('Error loading expenses:', error);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses(userId || '');
    
    // Only set up real-time subscription if userId exists
    if (!userId) return;

    let channel: any = null;
    
    const setupRealtime = async () => {
      try {
        // Create a new channel
        channel = supabase.channel(`expenses-channel-${userId}`);
        
        // Set up listeners
        channel
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'expenses',
              filter: `user_id=eq.${userId}`
            },
            (payload: any) => {
              console.log('New expense added:', payload);
              loadExpenses(userId);
            }
          )
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'expenses',
              filter: `user_id=eq.${userId}`
            },
            (payload: any) => {
              console.log('Expense updated:', payload);
              loadExpenses(userId);
            }
          )
          .on(
            'postgres_changes',
            {
              event: 'DELETE',
              schema: 'public',
              table: 'expenses',
              filter: `user_id=eq.${userId}`
            },
            (payload: any) => {
              console.log('Expense deleted:', payload);
              loadExpenses(userId);
            }
          );
        
        // Subscribe to the channel
        await channel.subscribe();
        console.log('Successfully subscribed to realtime updates');
      } catch (error) {
        console.error('Error setting up realtime subscription:', error);
      }
    };

    setupRealtime();

    // Cleanup function
    return () => {
      if (channel) {
        try {
          supabase.removeChannel(channel);
          console.log('Removed realtime channel');
        } catch (error) {
          console.error('Error removing realtime channel:', error);
        }
      }
    };
  }, [userId]);

  const addNewExpense = async (
    amount: number,
    category: string,
    description: string,
    date?: Date
  ) => {
    if (!userId) {
      throw new Error('User not authenticated');
    }

    try {
      const expenseDate = date || new Date();
      const { data, error } = await supabase
        .from('expenses')
        .insert([
          {
            user_id: userId,
            amount: amount,
            category: category,
            description: description,
            date: expenseDate.toISOString().split('T')[0],
            created_at: new Date().toISOString(),
          }
        ])
        .select()
        .single();

      if (error) throw error;
      
      // Manually refresh expenses to show the new one immediately
      await loadExpenses(userId);
      return data;
    } catch (error: any) {
      console.error('Error adding expense:', error);
      throw new Error(error.message || 'Failed to add expense');
    }
  };

  const removeExpense = async (expenseId: string) => {
    if (!userId) {
      throw new Error('User not authenticated');
    }

    try {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', expenseId);

      if (error) throw error;
      
      // Refresh expenses after deletion
      await loadExpenses(userId);
    } catch (error: any) {
      console.error('Error deleting expense:', error);
      throw new Error(error.message || 'Failed to delete expense');
    }
  };

  const updateExpense = async (
    expenseId: string,
    updates: any
  ) => {
    if (!userId) {
      throw new Error('User not authenticated');
    }

    try {
      const { data, error } = await supabase
        .from('expenses')
        .update(updates)
        .eq('id', expenseId)
        .select()
        .single();

      if (error) throw error;
      
      // Refresh expenses after update
      await loadExpenses(userId);
      return data;
    } catch (error: any) {
      console.error('Error updating expense:', error);
      throw new Error(error.message || 'Failed to update expense');
    }
  };

  return { 
    expenses, 
    loading, 
    addNewExpense, 
    removeExpense,
    updateExpense,
    refreshExpenses: () => userId && loadExpenses(userId) 
  };
};
