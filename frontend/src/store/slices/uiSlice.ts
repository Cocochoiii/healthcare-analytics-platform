/**
 * UI Slice - User interface state management
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import type { Notification } from '../../types';
import { storage } from '../../utils';

interface UIState {
  sidebar: {
    isOpen: boolean;
    isCollapsed: boolean;
  };
  theme: 'dark' | 'light' | 'system';
  notifications: Notification[];
  modals: Record<string, boolean>;
  loading: Record<string, boolean>;
}

const initialState: UIState = {
  sidebar: {
    isOpen: false,
    isCollapsed: storage.get('sidebar_collapsed', false) || false,
  },
  theme: storage.get('theme', 'dark') || 'dark',
  notifications: [],
  modals: {},
  loading: {},
};

// Slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Sidebar
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebar.isOpen = action.payload;
    },
    toggleSidebarCollapsed: (state) => {
      state.sidebar.isCollapsed = !state.sidebar.isCollapsed;
      storage.set('sidebar_collapsed', state.sidebar.isCollapsed);
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebar.isCollapsed = action.payload;
      storage.set('sidebar_collapsed', action.payload);
    },
    
    // Theme
    setTheme: (state, action: PayloadAction<'dark' | 'light' | 'system'>) => {
      state.theme = action.payload;
      storage.set('theme', action.payload);
    },
    
    // Notifications
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'timestamp'>>) => {
      state.notifications.push({
        ...action.payload,
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
      });
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
    
    // Modals
    openModal: (state, action: PayloadAction<string>) => {
      state.modals[action.payload] = true;
    },
    closeModal: (state, action: PayloadAction<string>) => {
      state.modals[action.payload] = false;
    },
    
    // Loading
    setLoading: (state, action: PayloadAction<{ key: string; value: boolean }>) => {
      state.loading[action.payload.key] = action.payload.value;
    },
  },
});

// Selectors
export const selectSidebarOpen = (state: RootState) => state.ui.sidebar.isOpen;
export const selectSidebarCollapsed = (state: RootState) => state.ui.sidebar.isCollapsed;
export const selectTheme = (state: RootState) => state.ui.theme;
export const selectNotifications = (state: RootState) => state.ui.notifications;
export const selectModal = (id: string) => (state: RootState) => state.ui.modals[id] || false;
export const selectLoading = (key: string) => (state: RootState) => state.ui.loading[key] || false;

export const {
  setSidebarOpen,
  toggleSidebarCollapsed,
  setSidebarCollapsed,
  setTheme,
  addNotification,
  removeNotification,
  clearNotifications,
  openModal,
  closeModal,
  setLoading,
} = uiSlice.actions;

export default uiSlice.reducer;
