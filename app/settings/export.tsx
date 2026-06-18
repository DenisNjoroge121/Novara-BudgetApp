// app/settings/export.tsx
import { useAuth } from '@/hooks/useAuth';
import { useExpenses } from '@/hooks/useExpenses';
import { useExport } from '@/hooks/useExport';
import { useGoals } from '@/hooks/useGoals';
import { useIncome } from '@/hooks/useIncome';
import { formatCurrency } from '@/utils/formatCurrency';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExportScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { expenses } = useExpenses(user?.id || null);
  const { goals } = useGoals(user?.id || null);
  const { monthlyIncomeSetting } = useIncome(user?.id || null);
  const { exportExpenses, exportGoals, exportFinancialSummary, loading } = useExport();

  const handleExportExpenses = async () => {
    try {
      await exportExpenses(expenses);
      Alert.alert('Success', 'Expenses exported successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to export expenses: ' + (error as Error).message);
    }
  };

  const handleExportGoals = async () => {
    try {
      await exportGoals(goals);
      Alert.alert('Success', 'Goals exported successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to export goals: ' + (error as Error).message);
    }
  };

  const handleExportFinancialSummary = async () => {
    try {
      await exportFinancialSummary(expenses, monthlyIncomeSetting || 0);
      Alert.alert('Success', 'Financial summary exported successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to export financial summary: ' + (error as Error).message);
    }
  };

  const handleExportAll = async () => {
    try {
      // Export expenses
      await exportExpenses(expenses);
      // Export goals
      await exportGoals(goals);
      // Export financial summary
      await exportFinancialSummary(expenses, monthlyIncomeSetting || 0);
      Alert.alert('Success', 'All data exported successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to export data: ' + (error as Error).message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Export Data</Text>
        
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            Export your financial data to backup or analyze in spreadsheet applications.
          </Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{expenses.length}</Text>
            <Text style={styles.statLabel}>Expenses</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{goals.length}</Text>
            <Text style={styles.statLabel}>Goals</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{formatCurrency(monthlyIncomeSetting || 0)}</Text>
            <Text style={styles.statLabel}>Income</Text>
          </View>
        </View>

        <View style={styles.optionsContainer}>
          <TouchableOpacity 
            style={[styles.exportButton, loading && styles.disabledButton]}
            onPress={handleExportExpenses}
            disabled={loading}
          >
            <Text style={styles.exportButtonText}>📊 Export Expenses (CSV)</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.exportButton, styles.goalsButton, loading && styles.disabledButton]}
            onPress={handleExportGoals}
            disabled={loading}
          >
            <Text style={styles.exportButtonText}>🎯 Export Goals (CSV)</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.exportButton, styles.summaryButton, loading && styles.disabledButton]}
            onPress={handleExportFinancialSummary}
            disabled={loading}
          >
            <Text style={styles.exportButtonText}>📋 Export Financial Summary (CSV)</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.exportButton, styles.allButton, loading && styles.disabledButton]}
            onPress={handleExportAll}
            disabled={loading}
          >
            <Text style={styles.exportButtonText}>📦 Export All Data (CSV)</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.notesContainer}>
          <Text style={styles.notesTitle}>📝 Notes:</Text>
          <Text style={styles.note}>• Files will be exported in CSV format</Text>
          <Text style={styles.note}>• You can open CSV files in Excel, Google Sheets, etc.</Text>
          <Text style={styles.note}>• Data is exported securely to your device</Text>
          <Text style={styles.note}>• No data is sent to external servers</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 30,
    color: '#333',
  },
  infoCard: {
    backgroundColor: '#e8f5e9',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  infoText: {
    fontSize: 16,
    color: '#2e784e',
    textAlign: 'center',
    lineHeight: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    margin: 20,
    marginBottom: 30,
  },
  statCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    minWidth: 80,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2e784e',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  optionsContainer: {
    margin: 20,
    gap: 15,
  },
  exportButton: {
    backgroundColor: '#2e784e',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
  },
  goalsButton: {
    backgroundColor: '#FF9800',
  },
  summaryButton: {
    backgroundColor: '#2196F3',
  },
  allButton: {
    backgroundColor: '#9C27B0',
  },
  disabledButton: {
    opacity: 0.7,
  },
  exportButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  notesContainer: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  notesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  note: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
});
