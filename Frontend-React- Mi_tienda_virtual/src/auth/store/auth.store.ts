import { create } from 'zustand';
import axios from 'axios';
import type { User } from '@/interfaces/user.interface';

import { loginAction } from '../actions/login.action';
import { checkAuthAction } from '../actions/check-auth.action';
import { logoutAction } from '../actions/logout.action';

type AuthStatus = 'authenticated' | 'not-authenticated' | 'checking';
export type LoginResult = 'success' | 'invalid' | 'locked';

type AuthState = {
  // Properties
  user: User | null;
  token: string | null;
  authStatus: AuthStatus;

  // Getters
  isAdmin: () => boolean;

  // Actions
  login: (
    email: string,
    password: string,
    turnstileToken: string,
  ) => Promise<LoginResult>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<boolean>;
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  // Implementación del Store
  user: null,
  token: null,
  authStatus: 'checking',

  // Getters
  isAdmin: () => {
    const roles = get().user?.roles || [];
    return roles.includes('admin');
    // return !!get().user?.roles.includes('admin')
  },

  // Actions
  login: async (email: string, password: string, turnstileToken: string) => {
    try {
      const data = await loginAction(email, password, turnstileToken);
      localStorage.setItem('token', data.token);

      set({ user: data.user, token: data.token, authStatus: 'authenticated' });

      return 'success';
    } catch (error) {
      localStorage.removeItem('token');
      set({ user: null, token: null, authStatus: 'not-authenticated' });
      return axios.isAxiosError(error) && error.response?.status === 429
        ? 'locked'
        : 'invalid';
    }
  },

  logout: async () => {
    try {
      await logoutAction();
    } finally {
      localStorage.removeItem('token');
      set({ user: null, token: null, authStatus: 'not-authenticated' });
    }
  },

  checkAuthStatus: async () => {
    try {
      const { user, token } = await checkAuthAction();
      set({
        user: user,
        token: token,
        authStatus: 'authenticated',
      });
      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      set({
        user: undefined,
        token: undefined,
        authStatus: 'not-authenticated',
      });

      return false;
    }
  },
}));
