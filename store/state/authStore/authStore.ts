import { makeAutoObservable } from 'mobx';
import { sendCodeApi, verifyCodeApi, logoutApi, getCurrentUserApi, updatePersonApi, archiveUserApi } from './authStore.api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAuthToken, getAuthTokenFromStorage } from '../../../src/core/utils/bearer-token';

export interface UserSubscription {
  id: number;
  name: string;
  duration: number;
  valid_thru: string;
}

export interface User {
  id: number;
  name: string;
  avatar: string | null;
  created_at: string;
  sub?: UserSubscription | null;
}

class AuthStore {
  isAuthenticated = false;
  isLoading = false;
  user: User | null = null;
  phoneNumber: string = '';
  requestId: string = '';
  errorMessage: string = '';

  constructor() {
    makeAutoObservable(this);
  }

  setPhoneNumber = (phone: string) => {
    this.phoneNumber = phone;
  };

  clearError = () => {
    this.errorMessage = '';
  };

  sendCode = async (phoneNumber: string): Promise<boolean> => {
    this.isLoading = true;
    this.errorMessage = '';
    this.phoneNumber = phoneNumber;

    try {
      const response = await sendCodeApi(phoneNumber);
      if (response.data.success) {
        this.requestId = response.data.request_id;
        this.isLoading = false;
        return true;
      }
      this.isLoading = false;
      return false;
    } catch (error: any) {
      this.isLoading = false;
      if (error.response?.data?.message) {
        this.errorMessage = error.response.data.message;
      } else {
        this.errorMessage = 'Ошибка отправки кода';
      }
      return false;
    }
  };

  verifyCode = async (code: string): Promise<boolean> => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await verifyCodeApi(this.phoneNumber, this.requestId, code);
      if (response.data.success) {
        this.user = response.data.user;
        this.isAuthenticated = true;
        if (response.data.token) {
          setAuthToken(response.data.token);
        }
        await AsyncStorage.setItem('isAuthenticated', 'true');
        this.isLoading = false;
        return true;
      }
      this.isLoading = false;
      return false;
    } catch (error: any) {
      this.isLoading = false;
      if (error.response?.status === 401) {
        this.errorMessage = 'Неверный код';
      } else if (error.response?.data?.message) {
        this.errorMessage = error.response.data.message;
      } else {
        this.errorMessage = 'Ошибка проверки кода';
      }
      return false;
    }
  };

  logout = async () => {
    try {
      await logoutApi();
    } catch (error) {
    }
    this.isAuthenticated = false;
    this.user = null;
    this.phoneNumber = '';
    this.requestId = '';
    setAuthToken(null);
    await AsyncStorage.removeItem('isAuthenticated');
  };

  checkAuth = async () => {
    const isAuth = await AsyncStorage.getItem('isAuthenticated');
    if (isAuth === 'true') {
      const token = await getAuthTokenFromStorage();
      if (token) {
        setAuthToken(token);
      }
      try {
        const response = await getCurrentUserApi();
        if (response.data.success) {
          this.user = response.data.user;
          this.isAuthenticated = true;
        }
      } catch (error) {
        this.isAuthenticated = false;
        setAuthToken(null);
        await AsyncStorage.removeItem('isAuthenticated');
      }
    }
  };

  updateAvatar = async (color: string, animal: string): Promise<boolean> => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await updatePersonApi({
        avatar: {
          color,
          animal,
        },
      });

      if (response.data.success) {
        const userResponse = await getCurrentUserApi();
        if (userResponse.data.success) {
          this.user = userResponse.data.user;
        }
        this.isLoading = false;
        return true;
      }

      this.isLoading = false;
      return false;
    } catch (error: any) {
      this.isLoading = false;
      if (error.response?.data?.message) {
        this.errorMessage = error.response.data.message;
      } else {
        this.errorMessage = 'Ошибка обновления аватара';
      }
      return false;
    }
  };

  archiveUser = async (): Promise<boolean> => {
    if (!this.user) {
      this.errorMessage = 'Пользователь не найден';
      return false;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await archiveUserApi(this.user.id);

      if (response.data.success) {
        this.isLoading = false;
        return true;
      }

      this.isLoading = false;
      this.errorMessage = response.data.message || 'Не удалось архивировать аккаунт';
      return false;
    } catch (error: any) {
      this.isLoading = false;
      if (error.response?.data?.message) {
        this.errorMessage = error.response.data.message;
      } else {
        this.errorMessage = 'Ошибка архивации аккаунта';
      }
      return false;
    }
  };
}

const authStore = new AuthStore();
export default authStore;
