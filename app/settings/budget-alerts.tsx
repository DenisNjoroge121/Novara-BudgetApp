import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BudgetAlertsScreen() {
  const { user } = useAuth();
  const [budgetLimits, setBudgetLimits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBudgetLimits();
  }, [user?.id]);

  const loadBudgetLimits = async () => {
    if (!user?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('category_budgets')
        .select('*')
        .eq('user_id', user.id)
        .order('category');

      if (error) throw error;
      setBudgetLimits(data || []);
    } catch (error) {
      console.error('Error loading budget limits:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateBudgetLimit = async (categoryId: string, limit: string) => {
    const limitAmount = parseFloat(limit);
    if (isNaN(limitAmount) || limitAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid budget amount');
      return;
    }

    try {
      const existingBudget = budgetLimits.find(b => b.category === categoryId);
      
      if (existingBudget) {
        // Update existing budget
        const { error } = await supabase
          .from('category_budgets')
          .update({
            monthly_limit: limitAmount,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingBudget.id);
        
        if (error) throw error;
      } else {
        // Create new budget
        const { error } = await supabase
          .from('category_budgets')
          .insert([
            {
              user_id: user?.id,
              category: categoryId,
              monthly_limit: limitAmount,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            }
          ]);
        
        if (error) throw error;
      }
      
      await loadBudgetLimits();
      Alert.alert('Success', 'Budget limit updated successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update budget limit');
    }
  };

  // Standard expense categories
  const CATEGORIES = [
    { id: 'food', name: 'Food & Dining' },
    { id: 'transport', name: 'Transportation' },
    { id: 'housing', name: 'Housing' },
    { id: 'utilities', name: 'Utilities' },
    { id: 'entertainment', name: 'Entertainment' },
    { id: 'shopping', name: 'Shopping' },
    { id: 'health', name: 'Health & Fitness' },
    { id: 'travel', name: 'Travel' },
    { id: 'personal', name: 'Personal Care' },
    { id: 'other', name: 'Other' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Budget Limits</Text>
        <Text style={styles.subtitle}>Set monthly spending limits for each category</Text>
        
        <View style={styles.section}>
          {CATEGORIES.map((category) => {
            const budget = budgetLimits.find(b => b.category === category.id);
            const [limit, setLimit] = useState(budget?.monthly_limit?.toString() || '');
            
            return (
              <View key={category.id} style={styles.budgetItem}>
                <Text style={styles.categoryName}>{category.name}</Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="KES 0.00"
                    value={limit}
                    onChangeText={setLimit}
                    keyboardType="numeric"
                  />
                  <TouchableOpacity 
                    style={styles.saveButton}
                    onPress={() => updateBudgetLimit(category.id, limit)}
                  >
                    <Text style={styles.saveButtonText}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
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
    color: '#333',
    textAlign: 'center',
    marginVertical: 30,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  section: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  budgetItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    marginRight: 10,
  },
  saveButton: {
    backgroundColor: '#2e784e',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
