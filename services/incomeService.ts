// services/incomeService.ts (Supabase version)
import { supabase } from '@/lib/supabase';

export const setMonthlyIncome = async (userId: string, amount: number) => {
  try {
    // Check if user already has monthly income setting
    const { data: existingSettings, error: selectError } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .eq('type', 'monthly_income');

    if (selectError && selectError.code !== 'PGRST116') throw selectError;

    const settingsData = {
      user_id: userId,
      type: 'monthly_income',
      amount: amount,
      updated_at: new Date().toISOString(),
    };

    if (existingSettings && existingSettings.length > 0) {
      // Update existing setting
      const { error: updateError } = await supabase
        .from('user_settings')
        .update(settingsData)
        .eq('id', existingSettings[0].id);

      if (updateError) throw updateError;
    } else {
      // Create new setting
      const { error: insertError } = await supabase
        .from('user_settings')
        .insert([settingsData]);

      if (insertError) throw insertError;
    }
  } catch (error: any) {
    console.error('Set monthly income error:', error);
    throw new Error(error.message || 'Failed to set monthly income');
  }
};

export const getMonthlyIncomeSetting = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('user_settings')
      .select('amount')
      .eq('user_id', userId)
      .eq('type', 'monthly_income')
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return 0; // No settings found
      }
      throw error;
    }

    return data?.amount || 0;
  } catch (error: any) {
    console.error('Get monthly income setting error:', error);
    return 0;
  }
};
