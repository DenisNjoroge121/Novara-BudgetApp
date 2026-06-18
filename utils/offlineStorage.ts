// utils/offlineStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const OFFLINE_EXPENSES_KEY = 'offline_expenses';
const OFFLINE_GOALS_KEY = 'offline_goals';
const USER_DATA_KEY = 'user_data';

export const dummy = () => {
  // Placeholder function to satisfy import requirements
  // No actual offline storage implementation
};

// Expense Offline Storage
export const saveOfflineExpense = async (expense: any): Promise<void> => {
  try {
    const existingExpenses = await getOfflineExpenses();
    const updatedExpenses = [...existingExpenses, { ...expense, id: Date.now().toString() }];
    await AsyncStorage.setItem(OFFLINE_EXPENSES_KEY, JSON.stringify(updatedExpenses));
  } catch (error) {
    console.error('Failed to save offline expense:', error);
  }
};

export const getOfflineExpenses = async (): Promise<any[]> => {
  try {
    const data = await AsyncStorage.getItem(OFFLINE_EXPENSES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get offline expenses:', error);
    return [];
  }
};

export const clearOfflineExpenses = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(OFFLINE_EXPENSES_KEY);
  } catch (error) {
    console.error('Failed to clear offline expenses:', error);
  }
};

export const removeOfflineExpense = async (expenseId: string): Promise<void> => {
  try {
    const expenses = await getOfflineExpenses();
    const updatedExpenses = expenses.filter((exp: any) => exp.id !== expenseId);
    await AsyncStorage.setItem(OFFLINE_EXPENSES_KEY, JSON.stringify(updatedExpenses));
  } catch (error) {
    console.error('Failed to remove offline expense:', error);
  }
};

// Goals Offline Storage
export const saveOfflineGoal = async (goal: any): Promise<void> => {
  try {
    const existingGoals = await getOfflineGoals();
    const updatedGoals = [...existingGoals, { ...goal, id: Date.now().toString() }];
    await AsyncStorage.setItem(OFFLINE_GOALS_KEY, JSON.stringify(updatedGoals));
  } catch (error) {
    console.error('Failed to save offline goal:', error);
  }
};

export const getOfflineGoals = async (): Promise<any[]> => {
  try {
    const data = await AsyncStorage.getItem(OFFLINE_GOALS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get offline goals:', error);
    return [];
  }
};

export const clearOfflineGoals = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(OFFLINE_GOALS_KEY);
  } catch (error) {
    console.error('Failed to clear offline goals:', error);
  }
};

export const removeOfflineGoal = async (goalId: string): Promise<void> => {
  try {
    const goals = await getOfflineGoals();
    const updatedGoals = goals.filter((goal: any) => goal.id !== goalId);
    await AsyncStorage.setItem(OFFLINE_GOALS_KEY, JSON.stringify(updatedGoals));
  } catch (error) {
    console.error('Failed to remove offline goal:', error);
  }
};

// User Data Offline Storage
export const saveUserData = async (userData: any): Promise<void> => {
  try {
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
  } catch (error) {
    console.error('Failed to save user data:', error);
  }
};

export const getUserData = async (): Promise<any | null> => {
  try {
    const data = await AsyncStorage.getItem(USER_DATA_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Failed to get user data:', error);
    return null;
  }
};

export const clearUserData = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(USER_DATA_KEY);
  } catch (error) {
    console.error('Failed to clear user data:', error);
  }
};

// Network Status
export const isOnline = async (): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    const response = await fetch('https://www.google.com', { 
      method: 'HEAD', 
      signal: controller.signal 
    });
    clearTimeout(timeoutId);
    
    return response.ok;
  } catch (error) {
    return false;
  }
};

// Sync Offline Data
export const syncOfflineData = async (userId: string): Promise<void> => {
  try {
    const isDeviceOnline = await isOnline();
    if (!isDeviceOnline) return;

    // Sync expenses
    const offlineExpenses = await getOfflineExpenses();
    if (offlineExpenses.length > 0) {
      // Import expense service here
      const { addExpense } = await import('@/services/expenseService');
      
      for (const expense of offlineExpenses) {
        try {
          await addExpense(
            userId,
            expense.amount,
            expense.category,
            expense.description,
            expense.date
          );
        } catch (error) {
          console.error('Failed to sync expense:', error);
        }
      }
      
      await clearOfflineExpenses();
    }

    // Sync goals
    const offlineGoals = await getOfflineGoals();
    if (offlineGoals.length > 0) {
      // Import goal service here
      const { addGoal } = await import('@/services/goalService');
      
      for (const goal of offlineGoals) {
        try {
          await addGoal(
            userId,
            goal.name,
            goal.targetAmount,
            goal.deadline,
            goal.description
          );
        } catch (error) {
          console.error('Failed to sync goal:', error);
        }
      }
      
      await clearOfflineGoals();
    }
  } catch (error) {
    console.error('Sync offline data error:', error);
  }
};
