/**
 * Alerts Slice - Alert state management
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import type { Alert, AlertFilter, Pagination } from '../../types';
import { alertsAPI, AlertQueryParams } from '../../services/api';

interface AlertsState {
  alerts: Alert[];
  filters: AlertFilter;
  pagination: Pagination | null;
  isLoading: boolean;
  error: string | null;
  summary: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    total_active: number;
  };
}

const initialState: AlertsState = {
  alerts: [],
  filters: {},
  pagination: null,
  isLoading: false,
  error: null,
  summary: { critical: 0, high: 0, medium: 0, low: 0, total_active: 0 },
};

// Async thunks
export const fetchAlerts = createAsyncThunk(
  'alerts/fetchAlerts',
  async (params: AlertQueryParams = {}, { rejectWithValue }) => {
    try {
      return await alertsAPI.getAll(params);
    } catch (error) {
      return rejectWithValue('Failed to fetch alerts');
    }
  }
);

export const acknowledgeAlert = createAsyncThunk(
  'alerts/acknowledgeAlert',
  async (id: string, { rejectWithValue }) => {
    try {
      return await alertsAPI.acknowledge(id);
    } catch (error) {
      return rejectWithValue('Failed to acknowledge alert');
    }
  }
);

export const resolveAlert = createAsyncThunk(
  'alerts/resolveAlert',
  async ({ id, notes }: { id: string; notes?: string }, { rejectWithValue }) => {
    try {
      return await alertsAPI.resolve(id, notes);
    } catch (error) {
      return rejectWithValue('Failed to resolve alert');
    }
  }
);

// Slice
const alertsSlice = createSlice({
  name: 'alerts',
  initialState,
  reducers: {
    setAlertFilters: (state, action: PayloadAction<AlertFilter>) => {
      state.filters = action.payload;
    },
    clearAlertFilters: (state) => {
      state.filters = {};
    },
    addAlert: (state, action: PayloadAction<Alert>) => {
      state.alerts.unshift(action.payload);
      state.summary.total_active += 1;
      const severity = action.payload.severity;
      state.summary[severity] += 1;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch alerts
      .addCase(fetchAlerts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAlerts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.alerts = action.payload.data;
        state.pagination = action.payload.pagination || null;
        if (action.payload.meta?.summary) {
          state.summary = action.payload.meta.summary as typeof state.summary;
        }
      })
      .addCase(fetchAlerts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Acknowledge alert
      .addCase(acknowledgeAlert.fulfilled, (state, action) => {
        const index = state.alerts.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.alerts[index] = action.payload;
        }
      })
      // Resolve alert
      .addCase(resolveAlert.fulfilled, (state, action) => {
        const index = state.alerts.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.alerts[index] = action.payload;
          state.summary.total_active = Math.max(0, state.summary.total_active - 1);
        }
      });
  },
});

// Selectors
export const selectAlerts = (state: RootState) => state.alerts.alerts;
export const selectActiveAlerts = (state: RootState) => 
  state.alerts.alerts.filter(a => a.status === 'active');
export const selectAlertsSummary = (state: RootState) => state.alerts.summary;
export const selectAlertsLoading = (state: RootState) => state.alerts.isLoading;
export const selectUnreadCount = (state: RootState) => state.alerts.summary.total_active;

export const { setAlertFilters, clearAlertFilters, addAlert } = alertsSlice.actions;
export default alertsSlice.reducer;
