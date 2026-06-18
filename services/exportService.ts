// services/exportService.ts
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export const exportExpensesToCSV = async (
  expenses: any[],
  fileName: string = `expenses_${new Date().toISOString().split('T')[0]}.csv`
): Promise<void> => {
  try {
    // Create CSV header
    const headers = ['Date', 'Category', 'Description', 'Amount (KES)'];
    const csvContent = [
      headers.join(','),
      ...expenses.map(expense => 
        `"${new Date(expense.date).toLocaleDateString()}","${expense.category}","${expense.description}",${expense.amount}`
      )
    ].join('\n');

    // Write to file
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, csvContent);

    // Share the file
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Export Expenses',
      });
    } else {
      throw new Error('Sharing is not available on this device');
    }
  } catch (error) {
    console.error('Export expenses error:', error);
    throw new Error('Failed to export expenses: ' + (error as Error).message);
  }
};

export const exportGoalsToCSV = async (
  goals: any[],
  fileName: string = `goals_${new Date().toISOString().split('T')[0]}.csv`
): Promise<void> => {
  try {
    // Create CSV header
    const headers = ['Goal Name', 'Target Amount (KES)', 'Current Amount (KES)', 'Progress %', 'Deadline', 'Status'];
    const csvContent = [
      headers.join(','),
      ...goals.map(goal => {
        const progress = goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0;
        const status = progress >= 100 ? 'Completed' : 'In Progress';
        return `"${goal.name}",${goal.target_amount},${goal.current_amount},${progress.toFixed(2)},"${new Date(goal.deadline).toLocaleDateString()}","${status}"`;
      })
    ].join('\n');

    // Write to file
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, csvContent);

    // Share the file
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Export Goals',
      });
    } else {
      throw new Error('Sharing is not available on this device');
    }
  } catch (error) {
    console.error('Export goals error:', error);
    throw new Error('Failed to export goals: ' + (error as Error).message);
  }
};

export const exportFinancialSummaryToCSV = async (
  expenses: any[],
  income: number,
  fileName: string = `financial_summary_${new Date().toISOString().split('T')[0]}.csv`
): Promise<void> => {
  try {
    // Calculate summary data
    const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
    const remaining = income - totalExpenses;
    const savingsRate = income > 0 ? ((income - totalExpenses) / income) * 100 : 0;

    // Group expenses by category
    const categoryTotals: Record<string, number> = {};
    expenses.forEach(expense => {
      if (categoryTotals[expense.category]) {
        categoryTotals[expense.category] += expense.amount || 0;
      } else {
        categoryTotals[expense.category] = expense.amount || 0;
      }
    });

    // Create CSV content
    const csvContent = [
      'Financial Summary Report',
      `Generated: ${new Date().toLocaleDateString()}`,
      '',
      'Overall Summary',
      'Metric,Amount (KES)',
      `Monthly Income,${income}`,
      `Total Expenses,${totalExpenses}`,
      `Remaining Budget,${remaining}`,
      `Savings Rate,${savingsRate.toFixed(2)}%`,
      '',
      'Expenses by Category',
      'Category,Amount (KES)',
      ...Object.entries(categoryTotals).map(([category, amount]) => 
        `"${category}",${amount}`
      ),
      '',
      'Detailed Expenses',
      'Date,Category,Description,Amount (KES)',
      ...expenses.map(expense => 
        `"${new Date(expense.date).toLocaleDateString()}","${expense.category}","${expense.description}",${expense.amount}`
      )
    ].join('\n');

    // Write to file
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, csvContent);

    // Share the file
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Export Financial Summary',
      });
    } else {
      throw new Error('Sharing is not available on this device');
    }
  } catch (error) {
    console.error('Export financial summary error:', error);
    throw new Error('Failed to export financial summary: ' + (error as Error).message);
  }
};

export const exportToPDF = async (
  title: string,
  content: string,
  fileName: string = `report_${new Date().toISOString().split('T')[0]}.txt`
): Promise<void> => {
  try {
    // For simplicity, we'll export as text file since PDF requires additional libraries
    // In a production app, you might want to use react-native-html-to-pdf or similar
    
    const fileContent = `
${title}
Generated on: ${new Date().toLocaleDateString()}

${content}
    `;

    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, fileContent);

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/plain',
        dialogTitle: 'Export Report',
      });
    } else {
      throw new Error('Sharing is not available on this device');
    }
  } catch (error) {
    console.error('Export to PDF error:', error);
    throw new Error('Failed to export report: ' + (error as Error).message);
  }
};
