// services/notificationService.ts (safe version)
export const notificationTemplates = {
  budgetLimit: (category: string, amount: number, limit: number) => ({
    title: 'Budget Alert!',
    body: `You've spent KES ${amount} on ${category}. You're approaching your limit of KES ${limit}.`
  }),
  
  goalProgress: (goalName: string, progress: number) => ({
    title: 'Goal Progress Update',
    body: `You're ${progress}% towards your ${goalName} goal! Keep going!`
  }),
  
  billReminder: (billName: string, dueDate: string) => ({
    title: 'Bill Due Reminder',
    body: `Your ${billName} bill is due on ${dueDate}. Don't forget to pay it!`
  }),
  
  weeklySummary: (totalSpent: number) => ({
    title: 'Weekly Spending Summary',
    body: `You spent KES ${totalSpent} this week. Check your budget for insights.`
  }),
  
  monthlySummary: (totalSpent: number, budget: number) => ({
    title: 'Monthly Budget Summary',
    body: `You spent KES ${totalSpent} of your KES ${budget} monthly budget.`
  })
};

// Safe notification functions that won't crash in Expo Go
export const safeRequestPermissions = async () => {
  try {
    const Notifications = await import('expo-notifications').catch(() => null);
    if (Notifications && Notifications.requestPermissionsAsync) {
      return await Notifications.requestPermissionsAsync();
    }
    return { status: 'denied' };
  } catch (error) {
    return { status: 'denied' };
  }
};

export const safeScheduleNotification = async (title: string, body: string) => {
  try {
    const Notifications = await import('expo-notifications').catch(() => null);
    if (Notifications && Notifications.scheduleNotificationAsync) {
      return await Notifications.scheduleNotificationAsync({
        content: { title, body, sound: 'default' },
        trigger: null,
      });
    }
    return null;
  } catch (error) {
    return null;
  }
};
