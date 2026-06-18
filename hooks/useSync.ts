// hooks/useSync.ts
import { addExpense } from '@/services/expenseService';
import {
    clearOfflineExpenses,
    getOfflineExpenses
} from '@/utils/offlineStorage';
import { useEffect } from 'react';

export const useSync = (userId: string | null) => {
  useEffect(() => {
    const syncOfflineData = async () => {
      if (!userId) return;
      
      try {
        const offlineExpenses = await getOfflineExpenses();
        if (offlineExpenses.length > 0) {
          // Sync each offline expense
          for (const expense of offlineExpenses) {
            await addExpense(
              userId,
              expense.amount,
              expense.category,
              expense.description,
              expense.date
            );
          }
          // Clear synced expenses
          await clearOfflineExpenses();
        }
      } catch (error) {
        console.error('Sync error:', error);
      }
    };

    syncOfflineData();
  }, [userId]);
};
