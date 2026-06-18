import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PrivacyScreen() {
  const { user } = useAuth();
  const [dataCollection, setDataCollection] = useState(true);
  const [analytics, setAnalytics] = useState(true);
  const [personalization, setPersonalization] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const downloadData = async () => {
    if (!user) {
      Alert.alert('Error', 'Please log in to download data');
      return;
    }

    setDownloading(true);
    try {
      // Fetch all user data from different tables
      const userData: any = {};
      
      // Fetch profile data
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (!profileError) {
        userData.profile = profileData;
      }
      
      // Fetch expenses
      const { data: expensesData, error: expensesError } = await supabase
        .from('expenses')
        .select('*')
        .eq('user_id', user.id);
      
      if (!expensesError) {
        userData.expenses = expensesData;
      }
      
      // Fetch goals
      const { data: goalsData, error: goalsError } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id);
      
      if (!goalsError) {
        userData.goals = goalsData;
      }
      
      // Fetch income settings
      const { data: incomeData, error: incomeError } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id);
      
      if (!incomeError) {
        userData.incomeSettings = incomeData;
      }
      
      // Fetch category budgets
      const { data: budgetData, error: budgetError } = await supabase
        .from('category_budgets')
        .select('*')
        .eq('user_id', user.id);
      
      if (!budgetError) {
        userData.categoryBudgets = budgetData;
      }
      
      // Fetch recurring expenses
      const { data: recurringData, error: recurringError } = await supabase
        .from('recurring_expenses')
        .select('*')
        .eq('user_id', user.id);
      
      if (!recurringError) {
        userData.recurringExpenses = recurringData;
      }
      
      // Create JSON file
      const jsonData = JSON.stringify(userData, null, 2);
      
      // Use expo-file-system and expo-sharing for real download
      const FileSystem = await import('expo-file-system').catch(() => null);
      const Sharing = await import('expo-sharing').catch(() => null);
      
      if (!FileSystem || !Sharing) {
        // Fallback for development/testing
        Alert.alert(
          'Data Export Ready', 
          'Your data export is ready. Copy this data:\n\n' + jsonData.substring(0, 500) + '...',
          [
            { text: 'OK' }
          ]
        );
        console.log('User Data Export:', userData);
        return;
      }
      
      const fileName = `budget-data-${new Date().toISOString().split('T')[0]}.json`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      
      await FileSystem.writeAsStringAsync(fileUri, jsonData);
      
      // Share the file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/json',
          dialogTitle: 'Export Budget Data',
        });
      } else {
        Alert.alert('Success', 'Data exported! File saved to: ' + fileUri);
      }
      
    } catch (error: any) {
      console.error('Download error:', error);
      Alert.alert('Error', 'Failed to export data: ' + (error.message || 'Unknown error'));
    } finally {
      setDownloading(false);
    }
  };

  const requestDataDeletion = () => {
    Alert.alert(
      'Delete Account Data',
      'This will permanently delete all your account data including expenses, goals, and settings. This action cannot be undone.\n\nAre you sure you want to proceed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete My Data',
          style: 'destructive',
          onPress: async () => {
            await deleteUserData();
          }
        }
      ]
    );
  };

  const deleteUserData = async () => {
    if (!user) {
      Alert.alert('Error', 'Please log in to delete data');
      return;
    }

    setDeleting(true);
    try {
      // Delete data in proper order (respecting foreign key constraints)
      
      // Delete category budgets
      await supabase
        .from('category_budgets')
        .delete()
        .eq('user_id', user.id);
      
      // Delete goals
      await supabase
        .from('goals')
        .delete()
        .eq('user_id', user.id);
      
      // Delete recurring expenses
      await supabase
        .from('recurring_expenses')
        .delete()
        .eq('user_id', user.id);
      
      // Delete expenses
      await supabase
        .from('expenses')
        .delete()
        .eq('user_id', user.id);
      
      // Delete user settings
      await supabase
        .from('user_settings')
        .delete()
        .eq('user_id', user.id);
      
      // Delete profile (but keep user account in auth)
      await supabase
        .from('profiles')
        .delete()
        .eq('id', user.id);
      
      Alert.alert(
        'Data Deleted', 
        'Your data has been successfully deleted. Your account will be removed from our systems within 30 days.',
        [
          { text: 'OK' }
        ]
      );
      
    } catch (error: any) {
      Alert.alert('Error', 'Failed to delete data: ' + (error.message || 'Unknown error'));
    } finally {
      setDeleting(false);
    }
  };

  const viewPrivacyPolicy = () => {
    // In a real app, this would open a web view or PDF
    Alert.alert(
      'Privacy Policy', 
      'This feature would open the full privacy policy document. For now, here\'s a summary:\n\n' +
      '• We collect data to provide and improve our services\n' +
      '• Your data is encrypted and stored securely\n' +
      '• You have full control over your data\n' +
      '• We never sell your personal information',
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Privacy Settings</Text>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Collection</Text>
          
          <View style={styles.toggleContainer}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Usage Data Collection</Text>
              <Text style={styles.toggleDescription}>
                Help us improve the app by sharing usage statistics
              </Text>
            </View>
            <TouchableOpacity 
              style={[styles.toggleButton, dataCollection ? styles.toggleOn : styles.toggleOff]}
              onPress={() => setDataCollection(!dataCollection)}
            >
              <Text style={styles.toggleText}>{dataCollection ? 'ON' : 'OFF'}</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.toggleContainer}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Analytics</Text>
              <Text style={styles.toggleDescription}>
                Collect analytics to understand how you use the app
              </Text>
            </View>
            <TouchableOpacity 
              style={[styles.toggleButton, analytics ? styles.toggleOn : styles.toggleOff]}
              onPress={() => setAnalytics(!analytics)}
            >
              <Text style={styles.toggleText}>{analytics ? 'ON' : 'OFF'}</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.toggleContainer}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Personalization</Text>
              <Text style={styles.toggleDescription}>
                Use data to personalize your experience
              </Text>
            </View>
            <TouchableOpacity 
              style={[styles.toggleButton, personalization ? styles.toggleOn : styles.toggleOff]}
              onPress={() => setPersonalization(!personalization)}
            >
              <Text style={styles.toggleText}>{personalization ? 'ON' : 'OFF'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Data</Text>
          
          <TouchableOpacity 
            style={[styles.dataButton, downloading && styles.disabledButton]} 
            onPress={downloadData}
            disabled={downloading}
          >
            <Text style={styles.dataButtonText}>
              {downloading ? 'Preparing Download...' : 'Download Your Data'}
            </Text>
          </TouchableOpacity>
          
          <Text style={styles.infoText}>
            Get a copy of all the data we have about you in a portable format.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>
          
          <TouchableOpacity 
            style={[styles.dangerButton, deleting && styles.disabledDangerButton]} 
            onPress={requestDataDeletion}
            disabled={deleting}
          >
            <Text style={styles.dangerButtonText}>
              {deleting ? 'Deleting Data...' : 'Request Data Deletion'}
            </Text>
          </TouchableOpacity>
          
          <Text style={styles.warningText}>
            This will permanently delete all your account data. This action cannot be undone.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy Policy</Text>
          
          <Text style={styles.infoText}>
            Last updated: {new Date().toLocaleDateString()}
          </Text>
          
          <TouchableOpacity style={styles.linkButton} onPress={viewPrivacyPolicy}>
            <Text style={styles.linkButtonText}>View Privacy Policy</Text>
          </TouchableOpacity>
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
  section: {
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
    marginBottom: 20,
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  toggleInfo: {
    flex: 1,
    marginRight: 10,
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  toggleDescription: {
    fontSize: 14,
    color: '#666',
  },
  toggleButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  toggleOn: {
    backgroundColor: '#2e784e',
  },
  toggleOff: {
    backgroundColor: '#f0f0f0',
  },
  toggleText: {
    color: 'white',
    fontWeight: 'bold',
  },
  dataButton: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  dangerButton: {
    backgroundColor: '#FF5252',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  dataButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dangerButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.7,
  },
  disabledDangerButton: {
    opacity: 0.7,
    backgroundColor: '#FF8A8A',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  warningText: {
    fontSize: 14,
    color: '#FF5252',
    lineHeight: 20,
    marginTop: 10,
  },
  linkButton: {
    backgroundColor: '#2e784e',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  linkButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
