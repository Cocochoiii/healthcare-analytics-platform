/**
 * Auth Slice - Authentication state management
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import type { AuthState, User, LoginCredentials, AuthResponse } from '../../types';
import { authAPI } from '../../services/api';
import { storage } from '../../utils';

// Initial state
const initialState: AuthState = {
  user: storage.get<User>('user'),
  access_token: storage.get<string>('access_token'),
  refresh_token: storage.get<string>('refresh_token'),
  is_authenticated: !!storage.get<string>('access_token'),
  is_loading: false,
  error: null,
};

// Async thunks
export const login = createAsyncThunk<AuthResponse, LoginCredentials>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      return await authAPI.login(credentials);
    } catch (error: unknown) {
      // Handle axios errors
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { detail?: string } }; message?: string };
        const message = axiosError.response?.data?.detail || axiosError.message || 'Login failed';
        return rejectWithValue(message);
      }
      const message = error instanceof Error ? error.message : 'Login failed';
      return rejectWithValue(message);
    }
  }
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await authAPI.logout();
});

export const refreshToken = createAsyncThunk(
  'auth/refreshToken',
  async (_, { rejectWithValue }) => {
    try {
      return await authAPI.refreshToken();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Token refresh failed';
      return rejectWithValue(message);
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      return await authAPI.getMe();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch user';
      return rejectWithValue(message);
    }
  }
);

// Slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        storage.set('user', state.user);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.is_loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.is_loading = false;
        state.is_authenticated = true;
        state.user = action.payload.user;
        state.access_token = action.payload.access_token;
        state.refresh_token = action.payload.refresh_token;
      })
      .addCase(login.rejected, (state, action) => {
        state.is_loading = false;
        state.error = action.payload as string || 'Login failed';
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.access_token = null;
        state.refresh_token = null;
        state.is_authenticated = false;
      })
      // Refresh token
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.access_token = action.payload.access_token;
      })
      .addCase(refreshToken.rejected, (state) => {
        state.user = null;
        state.access_token = null;
        state.refresh_token = null;
        state.is_authenticated = false;
      })
      // Fetch current user
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        storage.set('user', action.payload);
      });
  },
});

// Selectors
export const selectAuth = (state: RootState) => state.auth;
export const selectUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) => state.auth.is_authenticated;
export const selectIsLoading = (state: RootState) => state.auth.is_loading;
export const selectAuthError = (state: RootState) => state.auth.error;

export const { clearError, updateUser } = authSlice.actions;
export default authSlice.reducer;
