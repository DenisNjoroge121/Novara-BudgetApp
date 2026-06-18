import { useEffect, useState } from 'react';

export const useNotifications = () => {
  const [notification, setNotification] = useState<any>(undefined);
  const [hasPermission, setHasPermission] = useState<boolean>(false);

  useEffect(() => {
    let notificationListener: any;
    let responseListener: any;

    const setupNotifications = async () => {
      try {
        // Dynamically import notifications to avoid Expo Go issues
        const NotificationsModule = await import('expo-notifications').catch(() => null);
        
        if (!NotificationsModule) {
          console.log('Notifications module not available');
          return;
        }

        const Notifications = NotificationsModule.default || NotificationsModule;
        
        // Request permissions safely
        if (Notifications.getPermissionsAsync && Notifications.requestPermissionsAsync) {
          const { status: existingStatus } = await Notifications.getPermissionsAsync();
          let finalStatus = existingStatus;
          
          if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
          }
          
          setHasPermission(finalStatus === 'granted');
          
          if (finalStatus !== 'granted') {
            console.log('Notification permissions not granted');
            return;
          }
        }

        // Set up notification listeners safely
        if (Notifications.addNotificationReceivedListener) {
          notificationListener = Notifications.addNotificationReceivedListener((notification: any) => {
            setNotification(notification);
          });
        }

        if (Notifications.addNotificationResponseReceivedListener) {
          responseListener = Notifications.addNotificationResponseReceivedListener((response: any) => {
            console.log('Notification response received:', response);
          });
        }
      } catch (error) {
        console.log('Notifications not available in this environment:', error);
      }
    };

    setupNotifications();

    // Cleanup function
    return () => {
      try {
        if (notificationListener && typeof notificationListener.remove === 'function') {
          notificationListener.remove();
        }
        if (responseListener && typeof responseListener.remove === 'function') {
          responseListener.remove();
        }
      } catch (error) {
        console.log('Error cleaning up notification listeners');
      }
    };
  }, []);

  const sendBudgetLimitAlert = async (category: string, amount: number, limit: number) => {
    try {
      // Dynamically import notifications
      const NotificationsModule = await import('expo-notifications').catch(() => null);
      
      if (!NotificationsModule) {
        console.log('Notifications not available');
        return;
      }

      const Notifications = NotificationsModule.default || NotificationsModule;
      
      if (Notifications.scheduleNotificationAsync) {
        const title = 'Budget Alert!';
        const body = `You've spent KES ${amount} on ${category}. You're approaching your limit of KES ${limit}.`;
        
        await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
            sound: 'default',
          },
          trigger: null, // Immediate notification
        });
      }
    } catch (error) {
      console.log('Notifications not available in this environment');
    }
  };

  const sendGoalProgressUpdate = async (goalName: string, progress: number) => {
    try {
      // Dynamically import notifications
      const NotificationsModule = await import('expo-notifications').catch(() => null);
      
      if (!NotificationsModule) {
        console.log('Notifications not available');
        return;
      }

      const Notifications = NotificationsModule.default || NotificationsModule;
      
      if (Notifications.scheduleNotificationAsync) {
        const title = 'Goal Progress Update';
        const body = `You're ${progress}% towards your ${goalName} goal! Keep going!`;
        
        await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
            sound: 'default',
          },
          trigger: null, // Immediate notification
        });
      }
    } catch (error) {
      console.log('Notifications not available in this environment');
    }
  };

  return {
    notification,
    hasPermission,
    sendBudgetLimitAlert,
    sendGoalProgressUpdate,
  };
};