import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient, { TOKEN_KEY } from '../services/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      try {
        const token = await AsyncStorage.getItem(TOKEN_KEY);
        if (token) {
          const response = await apiClient.get('/auth/me');
          setUser(response.data.user);
        }
      } catch (error) {
        await AsyncStorage.removeItem(TOKEN_KEY);
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function saveSession(response) {
    await AsyncStorage.setItem(TOKEN_KEY, response.data.token);
    setUser(response.data.user);
  }

  async function login(email, password) {
    const response = await apiClient.post('/auth/login', { email, password });
    await saveSession(response);
  }

  async function adminLogin(email, password) {
    const response = await apiClient.post('/auth/admin-login', { email, password });
    await saveSession(response);
  }

  async function register(name, email, password) {
    const response = await apiClient.post('/auth/register', { name, email, password });
    await saveSession(response);
  }

  async function updateProfile(name, email) {
    const response = await apiClient.patch('/users/me', { name, email });
    setUser(response.data.user);
    return response.data.user;
  }

  async function changePassword(currentPassword, newPassword) {
    const response = await apiClient.patch('/users/me/password', { currentPassword, newPassword });
    await saveSession(response);
  }

  async function logout() {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      await AsyncStorage.removeItem(TOKEN_KEY);
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, adminLogin, register, updateProfile, changePassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
