/**
 * Analytics Slice - Dashboard metrics and analytics state
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import type { DashboardMetrics } from '../../types';
import { analyticsAPI } from '../../services/api';

interface AnalyticsState {
  dashboard: DashboardMetrics | null;
  realtime: Record<string, unknown> | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

const initialState: AnalyticsState = {
  dashboard: null,
  realtime: null,
  isLoading: false,
  error: null,
  lastUpdated: null,
};

// Async thunks
export const fetchDashboardMetrics = createAsyncThunk(
  'analytics/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      return await analyticsAPI.getDashboard();
    } catch (error) {
      return rejectWithValue('Failed to fetch dashboard metrics');
    }
  }
);

export const fetchRealtimeMetrics = createAsyncThunk(
  'analytics/fetchRealtime',
  async (_, { rejectWithValue }) => {
    try {
      return await analyticsAPI.getRealtime();
    } catch (error) {
      return rejectWithValue('Failed to fetch realtime metrics');
    }
  }
);

// Slice
const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    clearAnalytics: (state) => {
      state.dashboard = null;
      state.realtime = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Dashboard metrics
      .addCase(fetchDashboardMetrics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDashboardMetrics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dashboard = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchDashboardMetrics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Realtime metrics
      .addCase(fetchRealtimeMetrics.fulfilled, (state, action) => {
        state.realtime = action.payload;
      });
  },
});

// Selectors
export const selectDashboardMetrics = (state: RootState) => state.analytics.dashboard;
export const selectRealtimeMetrics = (state: RootState) => state.analytics.realtime;
export const selectAnalyticsLoading = (state: RootState) => state.analytics.isLoading;
export const selectLastUpdated = (state: RootState) => state.analytics.lastUpdated;

export const { clearAnalytics } = analyticsSlice.actions;
export default analyticsSlice.reducer;
