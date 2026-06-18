// hooks/useOffline.ts
import { isOnline, syncOfflineData } from '@/utils/offlineStorage';
// import NetInfo from '@react-native-netinfo/netinfo';
import { useCallback, useEffect } from 'react';
import { useAuth } from './useAuth';

export const useOffline = () => {
  const { user } = useAuth();
  
  const checkConnectionAndSync = useCallback(async () => {
    const isConnected = await isOnline();
    if (isConnected && user?.uid) {
      await syncOfflineData(user.uid);
    }
  }, [user?.uid]);

  useEffect(() => {
    // Check connection on mount
    checkConnectionAndSync();

    // Listen for network changes
    const unsubscribe = NetInfo.addEventListener(state => {
      if (state.isConnected && user?.uid) {
        syncOfflineData(user.uid);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [checkConnectionAndSync, user?.uid]);

  return { checkConnectionAndSync };
};
