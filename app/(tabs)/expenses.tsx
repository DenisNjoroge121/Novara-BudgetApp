// app/(tabs)/expenses.tsx (updated version)
import { EXPENSE_CATEGORIES } from '@/constants/categories';
import { useAuth } from '@/hooks/useAuth';
import { useExpenses } from '@/hooks/useExpenses';
import { formatCurrency } from '@/utils/formatCurrency';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExpensesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { expenses, loading, removeExpense, refreshExpenses } = useExpenses(user?.id || null);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    refreshExpenses().finally(() => setRefreshing(false));
  };

  const handleDeleteExpense = (expenseId: string, description: string) => {
    Alert.alert(
      'Delete Expense',
      `Are you sure you want to delete "${description}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => removeExpense(expenseId)
        }
      ]
    );
  };

  const getCategoryName = (categoryId: string) => {
    const category = EXPENSE_CATEGORIES.find(cat => cat.id === categoryId);
    return category ? category.name : categoryId;
  };

  const renderExpenseItem = ({ item }: { item: any }) => (
    <View style={styles.expenseItem}>
      <View style={styles.expenseInfo}>
        <Text style={styles.description}>{item.description}</Text>
        <Text style={styles.category}>{getCategoryName(item.category)}</Text>
        <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
      </View>
      <View style={styles.amountContainer}>
        <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
        <TouchableOpacity 
          onPress={() => handleDeleteExpense(item.id, item.description)}
          style={styles.deleteButton}
        >
          <Text style={styles.deleteButtonText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text>Loading expenses...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>My Expenses</Text>
          <Link href="/expenses/add" asChild>
            <TouchableOpacity style={styles.addButton}>
              <Text style={styles.addButtonText}>Add Expense</Text>
            </TouchableOpacity>
          </Link>
        </View>

        {expenses.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No expenses recorded yet</Text>
            <Text style={styles.emptySubtext}>Start tracking your spending today</Text>
            <TouchableOpacity 
              style={styles.createButton}
              onPress={() => router.push('/expenses/add')}
            >
              <Text style={styles.createButtonText}>Add Your First Expense</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={expenses}
            renderItem={renderExpenseItem}
            keyExtractor={(item) => item.id}
            style={styles.expenseList}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            ListHeaderComponent={
              <View style={styles.summaryHeader}>
                <Text style={styles.summaryText}>Total Expenses: {formatCurrency(expenses.reduce((sum, exp) => sum + exp.amount, 0))}</Text>
                <Text style={styles.summaryText}>Transactions: {expenses.length}</Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5', // Match your app's background color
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#2e784e',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  summaryHeader: {
    backgroundColor: '#e8f5e9',
    padding: 15,
    margin: 10,
    borderRadius: 8,
  },
  summaryText: {
    fontSize: 16,
    color: '#2e784e',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginBottom: 30,
    textAlign: 'center',
  },
  createButton: {
    backgroundColor: '#2e784e',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  createButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  expenseList: {
    flex: 1,
    padding: 10,
  },
  expenseItem: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  expenseInfo: {
    flex: 1,
  },
  description: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  category: {
    fontSize: 14,
    color: '#2e784e',
    marginBottom: 3,
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF5252',
    marginBottom: 5,
  },
  deleteButton: {
    padding: 5,
  },
  deleteButtonText: {
    color: '#FF5252',
    fontSize: 18,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  recurringButton: {
    backgroundColor: '#FF9800',
  },
  recurringItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  recurringText: {
    fontSize: 12,
    color: '#FF9800',
    fontStyle: 'italic',
  },
  editButton: {
    padding: 5,
  },
  editButtonText: {
    color: '#2196F3',
    fontSize: 18,
  },
  
});
const additionalStyles = {
  buttonGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  recurringButton: {
    backgroundColor: '#FF9800',
  },
  recurringItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  recurringText: {
    fontSize: 12,
    color: '#FF9800',
    fontStyle: 'italic',
  },
  editButton: {
    padding: 5,
  },
  editButtonText: {
    color: '#2196F3',
    fontSize: 18,
  },
};
