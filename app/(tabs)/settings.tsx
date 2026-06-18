import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(false);
  const [budgetAlertsEnabled, setBudgetAlertsEnabled] = React.useState(true);
  const [goalRemindersEnabled, setGoalRemindersEnabled] = React.useState(true);
  const [weeklySummaryEnabled, setWeeklySummaryEnabled] = React.useState(true);

  const settingsOptions = [
    { 
      title: 'Account', 
      subtitle: 'Manage your profile and security',
      icon: '👤',
      route: 'account'
    },
    { 
      title: 'Categories', 
      subtitle: 'Customize expense categories and budgets',
      icon: '🏷️',
      route: 'categories'
    },
    { 
      title: 'Export Data', 
      subtitle: 'Backup your financial data',
      icon: '💾',
      route: 'export'
    },
    { 
      title: 'Help & Support', 
      subtitle: 'Get assistance and FAQs',
      icon: '❓',
      route: 'help'
    },
  ];

  const handleOptionPress = (route: string) => {
    if (route === 'categories') {
      router.push('/settings/categories');
    } else if (route === 'export') {
      router.push('/settings/export');
    } else if (route === 'account') {
      router.push('/settings/account');
    } else {
      // Handle other routes
      console.log('Route not implemented:', route);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Settings</Text>

        {/* Notification Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingText}>Enable Notifications</Text>
              <Text style={styles.settingSubtext}>Receive budget alerts and reminders</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#767577', true: '#2e784e' }}
              thumbColor={notificationsEnabled ? '#ffffff' : '#f4f3f4'}
            />
          </View>
          
          {notificationsEnabled && (
            <>
              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingText}>Budget Alerts</Text>
                  <Text style={styles.settingSubtext}>Warnings when approaching limits</Text>
                </View>
                <Switch
                  value={budgetAlertsEnabled}
                  onValueChange={setBudgetAlertsEnabled}
                  trackColor={{ false: '#767577', true: '#2e784e' }}
                  thumbColor={budgetAlertsEnabled ? '#ffffff' : '#f4f3f4'}
                />
              </View>
              
              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingText}>Goal Reminders</Text>
                  <Text style={styles.settingSubtext}>Progress updates for goals</Text>
                </View>
                <Switch
                  value={goalRemindersEnabled}
                  onValueChange={setGoalRemindersEnabled}
                  trackColor={{ false: '#767577', true: '#2e784e' }}
                  thumbColor={goalRemindersEnabled ? '#ffffff' : '#f4f3f4'}
                />
              </View>
              
              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingText}>Weekly Summary</Text>
                  <Text style={styles.settingSubtext}>Weekly spending overview</Text>
                </View>
                <Switch
                  value={weeklySummaryEnabled}
                  onValueChange={setWeeklySummaryEnabled}
                  trackColor={{ false: '#767577', true: '#2e784e' }}
                  thumbColor={weeklySummaryEnabled ? '#ffffff' : '#f4f3f4'}
                />
              </View>
            </>
          )}
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          {settingsOptions.map((option, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.optionItem}
              onPress={() => handleOptionPress(option.route)}
            >
              <View style={styles.optionLeft}>
                <Text style={styles.optionIcon}>{option.icon}</Text>
                <View>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
                </View>
              </View>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerSection}>
          <TouchableOpacity 
            style={styles.dangerButton}
            onPress={() => {
              // Handle logout
              console.log('Logout pressed');
            }}
          >
            <Text style={styles.dangerText}>Logout</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.dangerButton}
            onPress={() => {
              // Handle delete account
              console.log('Delete account pressed');
            }}
          >
            <Text style={styles.dangerText}>Delete Account</Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appVersion}>Budget Tracker v1.0.0</Text>
          <Text style={styles.copyright}>© 2024 Budget Tracker. All rights reserved.</Text>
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
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    padding: 20,
    paddingBottom: 10,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  settingSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    fontSize: 20,
    marginRight: 15,
  },
  optionTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  optionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  arrow: {
    fontSize: 20,
    color: '#999',
  },
  dangerSection: {
    margin: 20,
    gap: 10,
  },
  dangerButton: {
    backgroundColor: '#FF5252',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  dangerText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  appInfo: {
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
  },
  appVersion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  copyright: {
    fontSize: 12,
    color: '#999',
  },
});
