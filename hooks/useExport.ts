// hooks/useExport.ts
import * as exportService from '@/services/exportService';
import { useState } from 'react';

export const useExport = () => {
  const [loading, setLoading] = useState(false);

  const exportExpenses = async (expenses: any[]) => {
    setLoading(true);
    try {
      await exportService.exportExpensesToCSV(expenses);
    } catch (error) {
      console.error('Export expenses error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const exportGoals = async (goals: any[]) => {
    setLoading(true);
    try {
      await exportService.exportGoalsToCSV(goals);
    } catch (error) {
      console.error('Export goals error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const exportFinancialSummary = async (expenses: any[], income: number) => {
    setLoading(true);
    try {
      await exportService.exportFinancialSummaryToCSV(expenses, income);
    } catch (error) {
      console.error('Export financial summary error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const exportReport = async (title: string, content: string) => {
    setLoading(true);
    try {
      await exportService.exportToPDF(title, content);
    } catch (error) {
      console.error('Export report error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    exportExpenses,
    exportGoals,
    exportFinancialSummary,
    exportReport
  };
};
