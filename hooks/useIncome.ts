// hooks/useIncome.ts
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

export const useIncome = (userId: string | null) => {
  const [monthlyIncomeSetting, setMonthlyIncomeSetting] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      loadMonthlyIncomeSetting(userId);
    } else {
      setMonthlyIncomeSetting(0);
      setLoading(false);
    }
  }, [userId]);

  const loadMonthlyIncomeSetting = async (uid: string) => {
    try {
      const { data, error } = await supabase
  .from('user_settings')
  .select('setting_value') // Keep this as is
  .eq('user_id', uid)
  .eq('setting_type', 'monthly_income') // Change 'type' to 'setting_type'
  .single();

const amount = data ? parseFloat(data.setting_value) : 0;
      setMonthlyIncomeSetting(amount);
    } catch (error) {
      console.error('Error loading monthly income setting:', error);
      setMonthlyIncomeSetting(0);
    } finally {
      setLoading(false);
    }
  };

  const setMonthlyIncome = async (amount: number) => {
    if (!userId) throw new Error('User not authenticated');
    
    try {
      // Check if setting already exists
      const { data: existingSettings } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', userId)
        .eq('setting_type', 'monthly_income');

      if (existingSettings && existingSettings.length > 0) {
        // Update existing setting
        const { error } = await supabase
          .from('user_settings')
          .update({
            setting_value: amount.toString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingSettings[0].id);

        if (error) throw error;
      } else {
        // Create new setting
        const { error } = await supabase
          .from('user_settings')
          .insert([
            {
              user_id: userId,
              setting_type: 'monthly_income',
              setting_value: amount.toString(),
              updated_at: new Date().toISOString(),
            }
          ]);

        if (error) throw error;
      }

      setMonthlyIncomeSetting(amount);
    } catch (error) {
      console.error('Error setting monthly income:', error);
      throw error;
    }
  };

  return { 
    monthlyIncomeSetting,
    loading,
    setMonthlyIncome,
    refreshIncome: () => userId && loadMonthlyIncomeSetting(userId)
  };
};
