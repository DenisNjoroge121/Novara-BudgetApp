// services/budgetChecker.ts
import { supabase } from '@/lib/supabase';

export const checkBudgetLimits = async (
  userId: string,
  sendBudgetLimitAlert: (category: string, amount: number, limit: number) => Promise<void>
) => {
  try {
    // Get user's category budgets (you'll need to implement this table)
    const { data: categoryBudgets, error: budgetsError } = await supabase
      .from('category_budgets')
      .select('*')
      .eq('user_id', userId);

    if (budgetsError) throw budgetsError;

    // Get current month's expenses by category
    const currentDate = new Date();
    const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    const { data: expenses, error: expensesError } = await supabase
      .from('expenses')
      .select('category, amount')
      .eq('user_id', userId)
      .gte('date', startDate.toISOString().split('T')[0])
      .lte('date', endDate.toISOString().split('T')[0]);

    if (expensesError) throw expensesError;

    // Group expenses by category
    const categoryTotals: Record<string, number> = {};
    expenses.forEach((expense: any) => {
      if (categoryTotals[expense.category]) {
        categoryTotals[expense.category] += expense.amount;
      } else {
        categoryTotals[expense.category] = expense.amount;
      }
    });

    // Check each category budget
    categoryBudgets?.forEach((budget: any) => {
      const spent = categoryTotals[budget.category] || 0;
      const limit = budget.monthly_limit;
      
      if (spent > 0 && limit > 0) {
        const percentage = (spent / limit) * 100;
        
        // Send alert at 80% and 100%
        if (percentage >= 80 && percentage < 100) {
          sendBudgetLimitAlert(budget.category, spent, limit);
        } else if (percentage >= 100) {
          sendBudgetLimitAlert(budget.category, spent, limit);
        }
      }
    });
  } catch (error) {
    console.error('Error checking budget limits:', error);
  }
};

// Schedule automatic budget checking
export const scheduleBudgetChecking = async () => {
  try {
    // This would run daily at 9 AM
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);

    // In a real implementation, you'd use expo-background-fetch or similar
    console.log('Budget checking scheduled for:', tomorrow);
  } catch (error) {
    console.error('Error scheduling budget checking:', error);
  }
};
