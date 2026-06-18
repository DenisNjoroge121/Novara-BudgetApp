import React, { useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { useGoals } from '../../hooks/useGoals';
import { useIncome } from '../../hooks/useIncome';
import { formatCurrency } from '../../utils/formatCurrency';

export default function GoalsScreen() {
  const { user } = useAuth();
  const { 
    goals, 
    loading, 
    addNewGoal, 
    removeGoal, 
    markSavingsAsCompleted, // Make sure this matches
    refreshGoals 
  } = useGoals(user?.id || null);
  
  const { monthlyIncomeSetting } = useIncome(user?.id || null);
  const [modalVisible, setModalVisible] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [autoCreateExpense, setAutoCreateExpense] = useState(false);

  const handleAddGoal = async () => {
    if (!user?.id) {
      Alert.alert('Error', 'Please log in to add goals');
      return;
    }

    if (!goalName || !targetAmount || !deadline) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const amount = parseFloat(targetAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid target amount');
      return;
    }

    const deadlineDate = new Date(deadline);
    if (isNaN(deadlineDate.getTime())) {
      Alert.alert('Error', 'Please enter a valid deadline (YYYY-MM-DD)');
      return;
    }

    try {
      await addNewGoal(goalName, amount, deadlineDate, description, autoCreateExpense);
      setModalVisible(false);
      setGoalName('');
      setTargetAmount('');
      setDeadline('');
      setDescription('');
      setAutoCreateExpense(false);
      Alert.alert('Success', 'Goal added successfully!');
    } catch (error: any) {
      console.error('Error adding goal:', error);
      Alert.alert('Error', 'Failed to add goal: ' + (error.message || error));
    }
  };

  // Handle marking savings as completed
  const handleMarkAsSaved = async (goal: any) => {
    try {
      await markSavingsAsCompleted(
        goal.id, 
        goal.name, 
        goal.monthly_savings || 0
      );
      
      Alert.alert('Success', 'Savings marked as completed!');
      
      // Refresh goals to update progress
      await refreshGoals();
    } catch (error: any) {
      Alert.alert('Error', 'Failed to mark savings: ' + (error.message || error));
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading goals...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Savings Goals</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>Add Goal</Text>
        </TouchableOpacity>
      </View>

      {/* Income Context */}
      {monthlyIncomeSetting > 0 && (
        <View style={styles.incomeContext}>
          <Text style={styles.incomeText}>
            Monthly Income: {formatCurrency(monthlyIncomeSetting)}
          </Text>
        </View>
      )}

      {goals.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No savings goals yet</Text>
          <Text style={styles.emptySubtext}>Set your first goal to start saving</Text>
          <TouchableOpacity 
            style={styles.createButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.createButtonText}>Create Your First Goal</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView style={styles.goalsList}>
          {goals.map(goal => {
            // Handle date properly
            const deadlineObj = typeof goal.deadline === 'string' 
              ? new Date(goal.deadline) 
              : goal.deadline;
            
            const progress = goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0;
            const daysLeft = deadlineObj && !isNaN(deadlineObj.getTime()) 
              ? Math.ceil((deadlineObj.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
              : 0;
            const isCompleted = progress >= 100;
            
            return (
              <View key={goal.id} style={styles.goalCard}>
                <View style={styles.goalHeader}>
                  <Text style={styles.goalName}>{goal.name}</Text>
                  <TouchableOpacity onPress={() => removeGoal(goal.id)}>
                    <Text style={styles.deleteButton}>✕</Text>
                  </TouchableOpacity>
                </View>
                
                {goal.description && (
                  <Text style={styles.goalDescription}>{goal.description}</Text>
                )}
                
                <View style={styles.goalDetails}>
                  <Text style={styles.goalAmount}>
                    {formatCurrency(goal.current_amount)} / {formatCurrency(goal.target_amount)}
                  </Text>
                  <Text style={styles.daysLeft}>
                    {deadlineObj && !isNaN(deadlineObj.getTime()) 
                      ? (daysLeft > 0 ? `${daysLeft} days left` : 'Deadline passed')
                      : 'Invalid date'}
                  </Text>
                </View>
                
                {/* Monthly Savings Recommendation with Tick Button */}
                <View style={styles.savingsRow}>
                  <View style={styles.savingsRecommendation}>
                    <Text style={styles.savingsText}>
                      Save this month: <Text style={styles.savingsAmount}>
                        {formatCurrency(goal.monthly_savings || 0)}
                      </Text>
                    </Text>
                  </View>
                  
                  <TouchableOpacity 
                    style={styles.tickButton}
                    onPress={() => handleMarkAsSaved(goal)}
                  >
                    <Text style={styles.tickButtonText}>✓ Mark as Saved</Text>
                  </TouchableOpacity>
                </View>
                
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { width: `${Math.min(progress, 100)}%` },
                      isCompleted && styles.completedProgress
                    ]} 
                  />
                </View>
                
                <Text style={[styles.progressText, isCompleted && styles.completedText]}>
                  {progress.toFixed(1)}% {isCompleted ? '✓ Completed' : 'Complete'}
                </Text>
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* Add Goal Modal */}
       <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Goal</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Goal Name*"
              value={goalName}
              onChangeText={setGoalName}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Target Amount (KES)*"
              value={targetAmount}
              onChangeText={setTargetAmount}
              keyboardType="numeric"
            />
            
            <TextInput
              style={styles.input}
              placeholder="Deadline (YYYY-MM-DD)*"
              value={deadline}
              onChangeText={setDeadline}
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Description (optional)"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />
            
            {/* Auto-create expense option */}
            <View style={styles.checkboxContainer}>
              <TouchableOpacity 
                onPress={() => setAutoCreateExpense(!autoCreateExpense)}
                style={styles.checkbox}
              >
                {autoCreateExpense && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
              <Text style={styles.checkboxLabel}>
                Automatically add as monthly expense
              </Text>
            </View>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setModalVisible(false);
                  setGoalName('');
                  setTargetAmount('');
                  setDeadline('');
                  setDescription('');
                  setAutoCreateExpense(false);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleAddGoal}
              >
                <Text style={styles.saveButtonText}>Save Goal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Financial Tips */}
      <View style={styles.tipsSection}>
        <Text style={styles.tipsTitle}>💡 Saving Tips</Text>
        <Text style={styles.tip}>• Set realistic goals with clear deadlines</Text>
        <Text style={styles.tip}>• Automate small daily savings</Text>
        <Text style={styles.tip}>• Track your progress regularly</Text>
      </View>
    </View>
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
  goalsList: {
    flex: 1,
    padding: 20,
  },
  goalCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  goalName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  deleteButton: {
    fontSize: 20,
    color: '#FF5252',
  },
  goalDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  goalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e784e',
  },
  daysLeft: {
    fontSize: 14,
    color: '#666',
  },
  progressBar: {
    height: 10,
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2e784e',
    borderRadius: 5,
  },
  completedProgress: {
    backgroundColor: '#4CAF50',
  },
  progressText: {
    fontSize: 14,
    color: '#666',
  },
  completedText: {
    color: '#4CAF50',
    fontWeight: 'bold',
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
  incomeContext: {
    backgroundColor: '#e8f5e9',
    margin: 20,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  incomeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e784e',
  },
  goalDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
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
  // New styles for auto-create expense feature
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 5,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#2e784e',
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkmark: {
    color: '#2e784e',
    fontWeight: 'bold',
    fontSize: 16,
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  // New styles for savings tick button
  savingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  savingsRecommendation: {
    backgroundColor: '#e8f5e9',
    padding: 10,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
  },
  savingsText: {
    fontSize: 14,
    color: '#2e784e',
    fontWeight: '500',
  },
  savingsAmount: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  tickButton: {
    backgroundColor: '#2e784e',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
    textAlign: 'center',
  },
});
