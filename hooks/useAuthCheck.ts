import { useAuth } from '../contexts/AuthContext';
import { router } from 'expo-router';
import { Alert } from 'react-native';
import { t } from '../locales';

export const useAuthCheck = () => {
  const { isAuthenticated } = useAuth();

  const requireAuth = (callback: () => void, showAlert: boolean = true) => {
    if (!isAuthenticated) {
      if (showAlert) {
        Alert.alert(
          t('auth.loginRequired'),
          t('auth.loginRequiredMessage'),
          [
            {
              text: t('common.cancel'),
              style: 'cancel',
            },
            {
              text: t('auth.login'),
              onPress: () => router.push('/(auth)/login'),
            },
          ]
        );
      } else {
        router.push('/(auth)/login');
      }
      return false;
    }

    callback();
    return true;
  };

  return { requireAuth, isAuthenticated };
};