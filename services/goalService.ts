// services/goalService.ts (Supabase version)
import { supabase } from '@/lib/supabase';

export const addGoal = async (
  name: string,
  targetAmount: number,
  deadline: Date,
  description: string = ''
) => {
  try {
    const { data, error } = await supabase
      .from('goals')
      .insert([
        {
          name: name,
          target_amount: targetAmount,
          current_amount: 0,
          deadline: deadline.toISOString(),
          description: description,
          created_at: new Date().toISOString(),
          is_active: true,
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error('Add goal error:', error);
    throw new Error(error.message || 'Failed to add goal');
  }
};

export const getGoals = async () => {
  try {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error: any) {
    console.error('Get goals error:', error);
    return [];
  }
};

export const updateGoalProgress = async (goalId: string, amount: number) => {
  try {
    const { data, error } = await supabase
      .from('goals')
      .update({ current_amount: amount })
      .eq('id', goalId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error('Update goal progress error:', error);
    throw new Error(error.message || 'Failed to update goal progress');
  }
};

export const deleteGoal = async (goalId: string) => {
  try {
    const { error } = await supabase
      .from('goals')
      .delete()
      .eq('id', goalId);

    if (error) throw error;
  } catch (error: any) {
    console.error('Delete goal error:', error);
    throw new Error(error.message || 'Failed to delete goal');
  }
};

export const getActiveGoals = async () => {
  try {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('is_active', true)
      .order('deadline', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error: any) {
    console.error('Get active goals error:', error);
    return [];
  }
};
