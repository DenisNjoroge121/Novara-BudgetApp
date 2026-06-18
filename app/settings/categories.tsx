// app/settings/categories.tsx
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CategoriesScreen() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<any[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [newBudget, setNewBudget] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBudget, setEditBudget] = useState('');

  useEffect(() => {
    loadCategoryBudgets();
  }, [user?.id]);

  const loadCategoryBudgets = async () => {
    if (!user?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('category_budgets')
        .select('*')
        .eq('user_id', user.id)
        .order('category');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading category budgets:', error);
    }
  };

  const addCategoryBudget = async () => {
    if (!user?.id || !newCategory || !newBudget) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const budgetAmount = parseFloat(newBudget);
    if (isNaN(budgetAmount) || budgetAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid budget amount');
      return;
    }

    try {
      const { error } = await supabase
        .from('category_budgets')
        .insert([
          {
            user_id: user.id,
            category: newCategory.trim(),
            monthly_limit: budgetAmount,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }
        ]);

      if (error) throw error;
      
      setNewCategory('');
      setNewBudget('');
      await loadCategoryBudgets();
      Alert.alert('Success', 'Category budget added successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add category budget');
    }
  };

  const updateCategoryBudget = async (id: string) => {
    const budgetAmount = parseFloat(editBudget);
    if (isNaN(budgetAmount) || budgetAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid budget amount');
      return;
    }

    try {
      const { error } = await supabase
        .from('category_budgets')
        .update({
          monthly_limit: budgetAmount,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;
      
      setEditingId(null);
      setEditBudget('');
      await loadCategoryBudgets();
      Alert.alert('Success', 'Category budget updated successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update category budget');
    }
  };

  const deleteCategoryBudget = async (id: string, category: string) => {
    Alert.alert(
      'Delete Category Budget',
      `Are you sure you want to delete the budget for ${category}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('category_budgets')
                .delete()
                .eq('id', id);

              if (error) throw error;
              
              await loadCategoryBudgets();
              Alert.alert('Success', 'Category budget deleted successfully!');
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete category budget');
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Category Budgets</Text>
        
        {/* Add New Category Form */}
        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Add New Category Budget</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Category name"
            value={newCategory}
            onChangeText={setNewCategory}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Monthly budget (KES)"
            value={newBudget}
            onChangeText={setNewBudget}
            keyboardType="numeric"
          />
          
          <TouchableOpacity 
            style={styles.addButton}
            onPress={addCategoryBudget}
          >
            <Text style={styles.addButtonText}>Add Category Budget</Text>
          </TouchableOpacity>
        </View>

        {/* Existing Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Category Budgets</Text>
          
          {categories.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No category budgets set</Text>
              <Text style={styles.emptySubtext}>Add your first category budget above</Text>
            </View>
          ) : (
            categories.map((category) => (
              <View key={category.id} style={styles.categoryItem}>
                {editingId === category.id ? (
                  <>
                    <Text style={styles.categoryName}>{category.category}</Text>
                    <TextInput
                      style={[styles.input, styles.smallInput]}
                      placeholder="Budget amount"
                      value={editBudget}
                      onChangeText={setEditBudget}
                      keyboardType="numeric"
                    />
                    <View style={styles.buttonGroup}>
                      <TouchableOpacity 
                        style={[styles.smallButton, styles.saveButton]}
                        onPress={() => updateCategoryBudget(category.id)}
                      >
                        <Text style={styles.buttonText}>Save</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={[styles.smallButton, styles.cancelButton]}
                        onPress={() => setEditingId(null)}
                      >
                        <Text style={styles.buttonText}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <>
                    <View style={styles.categoryInfo}>
                      <Text style={styles.categoryName}>{category.category}</Text>
                      <Text style={styles.budgetAmount}>KES {category.monthly_limit.toFixed(2)}</Text>
                    </View>
                    <View style={styles.actionButtons}>
                      <TouchableOpacity 
                        style={styles.editButton}
                        onPress={() => {
                          setEditingId(category.id);
                          setEditBudget(category.monthly_limit.toString());
                        }}
                      >
                        <Text style={styles.editButtonText}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.deleteButton}
                        onPress={() => deleteCategoryBudget(category.id, category.category)}
                      >
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            ))
          )}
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
  form: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    marginBottom: 15,
  },
  smallInput: {
    marginBottom: 10,
  },
  addButton: {
    backgroundColor: '#2e784e',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  section: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  categoryItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  budgetAmount: {
    fontSize: 16,
    color: '#2e784e',
    fontWeight: 'bold',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  smallButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  editButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  editButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#F44336',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
