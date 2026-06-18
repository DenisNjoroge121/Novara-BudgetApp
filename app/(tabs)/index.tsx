// app/(tabs)/index.tsx
import { useAuth } from '@/hooks/useAuth';
import { useExpenses } from '@/hooks/useExpenses';
import { useGoals } from '@/hooks/useGoals';
import { useIncome } from '@/hooks/useIncome';
import { useNotifications } from '@/hooks/useNotifications';
import { formatCurrency } from '@/utils/formatCurrency';
import { Link, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { expenses, totalExpenses, loading: expensesLoading } = useExpenses(user?.id || null);
  const { goals, loading: goalsLoading } = useGoals(user?.id || null);
  const { sendBudgetLimitAlert, sendGoalProgressUpdate } = useNotifications();
  const { monthlyIncomeSetting, setMonthlyIncome } = useIncome(user?.id || null);
  const [modalVisible, setModalVisible] = useState(false);
  const [incomeAmount, setIncomeAmount] = useState(monthlyIncomeSetting > 0 ? monthlyIncomeSetting.toString() : '');
  const [loading, setLoading] = useState(false);

  // Calculate this month's expenses
  const getThisMonthExpenses = () => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    
    return expenses
      .filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate.getMonth() === thisMonth && expenseDate.getFullYear() === thisYear;
      })
      .reduce((sum, expense) => sum + expense.amount, 0);
  };

  const thisMonthExpenses = getThisMonthExpenses();
  const monthlyIncome = monthlyIncomeSetting || 0;
  const remainingBudget = monthlyIncome - thisMonthExpenses;

  // Get recent expenses (last 3)
  const recentExpenses = expenses.slice(0, 3);

  // Get active goals
  const activeGoals = goals.filter(goal => {
    const daysLeft = Math.ceil((goal.deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysLeft > 0;
  });

  const getCategoryName = (categoryId: string) => {
    const categories = [
      { id: 'food', name: 'Food & Dining' },
      { id: 'transport', name: 'Transportation' },
      { id: 'housing', name: 'Housing' },
      { id: 'utilities', name: 'Utilities' },
      { id: 'entertainment', name: 'Entertainment' },
      { id: 'shopping', name: 'Shopping' },
      { id: 'health', name: 'Healthcare' },
      { id: 'other', name: 'Other' },
    ];
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : categoryId;
  };

  const handleSetIncome = async () => {
    if (!incomeAmount) {
      Alert.alert('Error', 'Please enter an income amount');
      return;
    }

    const amount = parseFloat(incomeAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      await setMonthlyIncome(amount);
      setModalVisible(false);
      setIncomeAmount('');
      Alert.alert('Success', 'Monthly income updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update income');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkBudgetLimits = async () => {
      try{
        // Example: Check if any category is over 80% of its budget
        // This would require implementing category budgets
        if (monthlyIncome > 0) {
          const spendingRatio = thisMonthExpenses / monthlyIncome;
          if (spendingRatio > 0.8) {
            await sendBudgetLimitAlert('Overall Budget', thisMonthExpenses, monthlyIncome);
          }
        }
      }catch (error) {
      console.log('Notifications not available in this environment');
      }
      
    };

    checkBudgetLimits();
  }, [thisMonthExpenses, monthlyIncome]);

  if (expensesLoading || goalsLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        {/* Welcome Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Hello, {profile?.name || 'User'}!</Text>
          <Text style={styles.welcomeText}>Welcome back to your budget tracker</Text>
        </View>

        {/* Income Setting */}
        <View style={styles.incomeCard}>
          <View style={styles.incomeHeader}>
            <Text style={styles.incomeLabel}>Monthly Income</Text>
            <TouchableOpacity onPress={() => setModalVisible(true)}>
              <Text style={styles.editIncome}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.incomeAmount}>
            {formatCurrency(monthlyIncome)}
          </Text>
          <Text style={styles.incomeNote}>Set your expected monthly income</Text>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Budget Status</Text>
          <View style={styles.monthlySummary}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Income</Text>
              <Text style={styles.incomeAmount}>{formatCurrency(monthlyIncome)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Expenses</Text>
              <Text style={styles.expenseAmount}>{formatCurrency(thisMonthExpenses)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Remaining</Text>
              <Text style={[
                styles.remainingAmount,
                remainingBudget < 0 ? styles.negativeAmount : styles.positiveAmount
              ]}>
                {formatCurrency(remainingBudget)}
              </Text>
            </View>
          </View>
          {remainingBudget < 0 && (
            <Text style={styles.warningText}>
              ⚠️ You've exceeded your budget by {formatCurrency(Math.abs(remainingBudget))}
            </Text>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/expenses/add')}
          >
            <Text style={styles.actionText}>➕ Add Expense</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={() => router.push('/(tabs)/reports')}
          >
            <Text style={styles.actionText}>📊 View Reports</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Expenses */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Expenses</Text>
            <Link href="/(tabs)/expenses">
              <Text style={styles.viewAll}>View All</Text>
            </Link>
          </View>
          {recentExpenses.length === 0 ? (
            <View style={styles.placeholderContainer}>
              <Text style={styles.placeholder}>No recent expenses</Text>
              <Text style={styles.placeholderSubtext}>Add your first expense to get started</Text>
            </View>
          ) : (
            recentExpenses.map((expense, index) => (
              <View key={expense.id} style={styles.recentExpenseItem}>
                <View style={styles.expenseLeft}>
                  <Text style={styles.expenseDescription}>{expense.description}</Text>
                  <Text style={styles.expenseCategory}>{getCategoryName(expense.category)}</Text>
                </View>
                <Text style={styles.expenseAmount}>{formatCurrency(expense.amount)}</Text>
              </View>
            ))
          )}
        </View>

        {/* Active Goals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Goals</Text>
            <Link href="/(tabs)/goals" asChild>
              <TouchableOpacity>
                <Text style={styles.sectionLink}>View All</Text>
              </TouchableOpacity>
            </Link>
          </View>
          
          {goals.length > 0 ? (
            goals
              .filter(goal => {
                // Filter for active/incomplete goals
                const progress = goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0;
                return progress < 100;
              })
              .slice(0, 3) // Show only first 3 goals
              .map((goal) => {
                // Handle date properly
                const deadlineDate = typeof goal.deadline === 'string' 
                  ? new Date(goal.deadline) 
                  : goal.deadline;
                
                const progress = goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0;
                const daysLeft = deadlineDate && !isNaN(deadlineDate.getTime()) 
                  ? Math.ceil((deadlineDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                  : 0;
                
                return (
                  <View key={goal.id} style={styles.goalItem}>
                    <View style={styles.goalHeader}>
                      <Text style={styles.goalName}>{goal.name}</Text>
                      <Text style={styles.daysLeft}>
                        {deadlineDate && !isNaN(deadlineDate.getTime()) 
                          ? (daysLeft > 0 ? `${daysLeft} days` : 'Overdue')
                          : 'Invalid date'}
                      </Text>
                    </View>
                    
                    <View style={styles.goalProgressContainer}>
                      <View style={styles.goalProgressBackground}>
                        <View 
                          style={[
                            styles.goalProgressFill, 
                            { width: `${Math.min(progress, 100)}%` }
                          ]} 
                        />
                      </View>
                      <Text style={styles.goalProgressText}>
                        {formatCurrency(goal.current_amount)} / {formatCurrency(goal.target_amount)}
                      </Text>
                    </View>
                    
                    <Text style={styles.goalProgressPercent}>
                      {progress.toFixed(1)}% complete
                    </Text>
                  </View>
                );
              })
          ) : (
            <Text style={styles.emptyText}>No active goals</Text>
          )}
          
          <Link href="/(tabs)/goals" asChild>
            <TouchableOpacity style={styles.viewAllButton}>
              <Text style={styles.viewAllText}>Manage Goals</Text>
            </TouchableOpacity>
          </Link>
        </View>

        {/* Financial Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>💡 Financial Tips</Text>
          <Text style={styles.tip}>• Track expenses daily for better awareness</Text>
          <Text style={styles.tip}>• Set aside 20% of income for savings</Text>
          <Text style={styles.tip}>• Review your budget weekly</Text>
        </View>

        {/* Income Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Set Monthly Income</Text>
              
              <TextInput
                style={styles.input}
                placeholder="Enter monthly income (KES)"
                value={incomeAmount}
                onChangeText={setIncomeAmount}
                keyboardType="numeric"
              />
              
              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setModalVisible(false);
                    setIncomeAmount(monthlyIncomeSetting > 0 ? monthlyIncomeSetting.toString() : '');
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={handleSetIncome}
                  disabled={loading}
                >
                  <Text style={styles.saveButtonText}>
                    {loading ? 'Saving...' : 'Save'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#2e784e',
    padding: 30,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  greeting: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 20,
    marginBottom: 5,
  },
  welcomeText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
  },
  incomeCard: {
    backgroundColor: '#e8f5e9',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  incomeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  incomeLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e784e',
  },
  editIncome: {
    color: '#2e784e',
    fontSize: 14,
    fontWeight: 'bold',
  },
  incomeAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2e784e',
    marginBottom: 5,
  },
  incomeNote: {
    fontSize: 14,
    color: '#666',
  },
  balanceCard: {
    backgroundColor: '#2e784e',
    margin: 20,
    padding: 30,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    marginBottom: 5,
  },
  monthlySummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginBottom: 5,
  },
  incomeAmount: {
    color: '#4CAF50',
    fontWeight: 'bold',
    fontSize: 16,
  },
  expenseAmount: {
    color: '#FFEB3B',
    fontWeight: 'bold',
    fontSize: 16,
  },
  remainingAmount: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  positiveAmount: {
    color: '#4CAF50',
  },
  negativeAmount: {
    color: '#FF5252',
  },
  warningText: {
    color: '#FFEB3B',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
  },
  quickActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#2e784e',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#e0e0e0',
  },
  actionText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  section: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  viewAll: {
    color: '#2e784e',
    fontSize: 14,
  },
  placeholderContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  placeholder: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  placeholderSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  recentExpenseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  expenseLeft: {
    flex: 1,
  },
  expenseDescription: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 3,
  },
  expenseCategory: {
    fontSize: 14,
    color: '#2e784e',
  },
  expenseAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF5252',
  },
  goalPreview: {
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    marginBottom: 10,
  },
  goalName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  goalProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  goalProgressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 10,
  },
 goalProgressFill: {
    height: '100%',
    backgroundColor: '#2e784e',
    borderRadius: 4,
  },
  goalProgressText: {
    fontSize: 12,
    color: '#666',
    minWidth: 40,
  },
  goalDetails: {
    fontSize: 14,
    color: '#666',
  },
  tipsSection: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 30,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  tip: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    width: '90%',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#2e784e',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
   goalItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  goalName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  daysLeft: {
    fontSize: 12,
    color: '#999',
  },
  goalProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  goalProgressBackground: {
    flex: 1,
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 10,
  },
  goalProgressFill: {
    height: '100%',
    backgroundColor: '#2e784e',
    borderRadius: 4,
  },
  goalProgressText: {
    fontSize: 12,
    color: '#666',
  },
  goalProgressPercent: {
    fontSize: 12,
    color: '#999',
  },
  viewAllButton: {
    marginTop: 15,
    padding: 10,
    alignItems: 'center',
  },
  viewAllText: {
    color: '#2e784e',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    padding: 20,
  },
});
