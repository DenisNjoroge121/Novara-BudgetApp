// utils/chartUtils.ts (fixed version)
export const generateColors = (count: number): string[] => {
  const colors = [];
  for (let i = 0; i < count; i++) {
    const hue = (i * 360 / Math.max(count, 1)) % 360;
    colors.push(`hsl(${hue}, 70%, 50%)`);
  }
  return colors;
};

export const formatChartData = (data: Record<string, number>, maxItems: number = 8) => {
  // Handle empty or undefined data
  if (!data) {
    return [];
  }
  
  // Sort by value descending
  const sortedEntries = Object.entries(data).sort((a, b) => (b[1] || 0) - (a[1] || 0));
  
  // Take top items
  const topEntries = sortedEntries.slice(0, maxItems);
  
  // Generate colors
  const colors = generateColors(topEntries.length);
  
  return topEntries.map(([name, value], index) => ({
    name,
    population: value || 0,
    color: colors[index],
    legendFontColor: '#7F7F7F',
    legendFontSize: 12,
  }));
};

export const getMonthlyTrendData = (expenses: any[], monthsToShow: number = 6) => {
  // Handle empty expenses array
  if (!expenses || expenses.length === 0) {
    return {
      labels: [],
      datasets: [{
        data: []
      }]
    };
  }
  
  const monthlyTotals: Record<string, number> = {};
  const today = new Date();
  
  // Initialize months
  for (let i = monthsToShow - 1; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const monthKey = date.toLocaleDateString('default', { month: 'short' });
    monthlyTotals[monthKey] = 0;
  }
  
  // Sum expenses by month
  expenses.forEach(expense => {
    if (expense && expense.date) {
      const expenseDate = new Date(expense.date);
      const monthKey = expenseDate.toLocaleDateString('default', { month: 'short' });
      if (monthlyTotals.hasOwnProperty(monthKey)) {
        monthlyTotals[monthKey] += expense.amount || 0;
      }
    }
  });
  
  const labels = Object.keys(monthlyTotals);
  const data = Object.values(monthlyTotals);
  
  return {
    labels,
    datasets: [{
      data,
    }]
  };
};

export const getWeeklyTrendData = (expenses: any[]) => {
  // Handle empty expenses array
  if (!expenses || expenses.length === 0) {
    return {
      labels: [],
      datasets: [{
        data: []
      }]
    };
  }
  
  const dailyTotals: Record<string, number> = {};
  const today = new Date();
  
  // Initialize last 7 days
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dayKey = date.toLocaleDateString('default', { weekday: 'short' });
    dailyTotals[dayKey] = 0;
  }
  
  // Sum expenses by day
  expenses.forEach(expense => {
    if (expense && expense.date) {
      const expenseDate = new Date(expense.date);
      const dayKey = expenseDate.toLocaleDateString('default', { weekday: 'short' });
      if (dailyTotals.hasOwnProperty(dayKey)) {
        dailyTotals[dayKey] += expense.amount || 0;
      }
    }
  });
  
  const labels = Object.keys(dailyTotals);
  const data = Object.values(dailyTotals);
  
  return {
    labels,
    datasets: [{
      data,
      strokeWidth: 2,
    }]
  };
};

export const calculateInsights = (expenses: any[], categoryTotals: Record<string, number>) => {
  // Handle empty data
  if (!expenses) expenses = [];
  if (!categoryTotals) categoryTotals = {};
  
  const totalSpent = expenses.reduce((sum, exp) => sum + (exp?.amount || 0), 0);
  const avgExpense = expenses.length > 0 ? totalSpent / expenses.length : 0;
  const topCategory = Object.keys(categoryTotals).sort((a, b) => (categoryTotals[b] || 0) - (categoryTotals[a] || 0))[0] || 'None';
  
  return {
    totalSpent,
    avgExpense,
    topCategory,
    transactionCount: expenses.length,
  };
};
