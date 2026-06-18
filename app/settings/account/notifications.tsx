import { useAuth } from '@/hooks/useAuth';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NotificationsScreen() {
  const { user } = useAuth();
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState(true);
  const [goalReminders, setGoalReminders] = useState(true);
  const [weeklySummaries, setWeeklySummaries] = useState(true);
  const [promotionalEmails, setPromotionalEmails] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Notification Settings</Text>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notification Channels</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingText}>Push Notifications</Text>
              <Text style={styles.settingSubtext}>Receive alerts on your device</Text>
            </View>
            <Switch
              value={pushNotifications}
              onValueChange={setPushNotifications}
              trackColor={{ false: '#767577', true: '#2e784e' }}
              thumbColor={pushNotifications ? '#ffffff' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingText}>Email Notifications</Text>
              <Text style={styles.settingSubtext}>Receive emails about your account</Text>
            </View>
            <Switch
              value={emailNotifications}
              onValueChange={setEmailNotifications}
              trackColor={{ false: '#767577', true: '#2e784e' }}
              thumbColor={emailNotifications ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Budget Notifications</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingText}>Budget Alerts</Text>
              <Text style={styles.settingSubtext}>Warnings when approaching limits</Text>
            </View>
            <Switch
              value={budgetAlerts}
              onValueChange={setBudgetAlerts}
              trackColor={{ false: '#767577', true: '#2e784e' }}
              thumbColor={budgetAlerts ? '#ffffff' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingText}>80% Budget Warning</Text>
              <Text style={styles.settingSubtext}>Alert at 80% of budget limit</Text>
            </View>
            <Switch
              value={true}
              disabled={true}
              trackColor={{ false: '#767577', true: '#2e784e' }}
              thumbColor={'#ffffff'}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingText}>100% Budget Alert</Text>
              <Text style={styles.settingSubtext}>Alert when budget is exceeded</Text>
            </View>
            <Switch
              value={true}
              disabled={true}
              trackColor={{ false: '#767577', true: '#2e784e' }}
              thumbColor={'#ffffff'}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Goal Notifications</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingText}>Goal Reminders</Text>
              <Text style={styles.settingSubtext}>Progress updates for goals</Text>
            </View>
            <Switch
              value={goalReminders}
              onValueChange={setGoalReminders}
              trackColor={{ false: '#767577', true: '#2e784e' }}
              thumbColor={goalReminders ? '#ffffff' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingText}>Milestone Achievements</Text>
              <Text style={styles.settingSubtext}>Celebration when reaching milestones</Text>
            </View>
            <Switch
              value={true}
              disabled={true}
              trackColor={{ false: '#767577', true: '#2e784e' }}
              thumbColor={'#ffffff'}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reports & Summaries</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingText}>Weekly Summary</Text>
              <Text style={styles.settingSubtext}>Weekly spending overview</Text>
            </View>
            <Switch
              value={weeklySummaries}
              onValueChange={setWeeklySummaries}
              trackColor={{ false: '#767577', true: '#2e784e' }}
              thumbColor={weeklySummaries ? '#ffffff' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingText}>Monthly Report</Text>
              <Text style={styles.settingSubtext}>Detailed monthly financial report</Text>
            </View>
            <Switch
              value={true}
              disabled={true}
              trackColor={{ false: '#767577', true: '#2e784e' }}
              thumbColor={'#ffffff'}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Marketing Communications</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingText}>Promotional Emails</Text>
              <Text style={styles.settingSubtext}>Special offers and product updates</Text>
            </View>
            <Switch
              value={promotionalEmails}
              onValueChange={setPromotionalEmails}
              trackColor={{ false: '#767577', true: '#2e784e' }}
              thumbColor={promotionalEmails ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>

        <View style={styles.section}>
          <TouchableOpacity style={styles.dangerButton}>
            <Text style={styles.dangerButtonText}>Unsubscribe from All Emails</Text>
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
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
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
  dangerButton: {
    backgroundColor: '#FF5252',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  dangerButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
