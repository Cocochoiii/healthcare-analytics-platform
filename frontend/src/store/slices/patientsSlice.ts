/**
 * Patients Slice - Patient state management
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import type { Patient, VitalSigns, PatientFilters, Pagination } from '../../types';
import { patientsAPI, PatientQueryParams } from '../../services/api';

interface PatientsState {
  patients: Patient[];
  selectedPatient: Patient | null;
  vitals: Record<string, VitalSigns[]>;
  filters: PatientFilters;
  pagination: Pagination | null;
  isLoading: boolean;
  isLoadingVitals: boolean;
  error: string | null;
}

const initialState: PatientsState = {
  patients: [],
  selectedPatient: null,
  vitals: {},
  filters: {},
  pagination: null,
  isLoading: false,
  isLoadingVitals: false,
  error: null,
};

// Async thunks
export const fetchPatients = createAsyncThunk(
  'patients/fetchPatients',
  async (params: PatientQueryParams = {}, { rejectWithValue }) => {
    try {
      return await patientsAPI.getAll(params);
    } catch (error: unknown) {
      return rejectWithValue('Failed to fetch patients');
    }
  }
);

export const fetchPatientById = createAsyncThunk(
  'patients/fetchPatientById',
  async (id: string, { rejectWithValue }) => {
    try {
      return await patientsAPI.getById(id);
    } catch (error: unknown) {
      return rejectWithValue('Failed to fetch patient');
    }
  }
);

export const fetchPatientVitals = createAsyncThunk(
  'patients/fetchPatientVitals',
  async ({ id, hours = 24 }: { id: string; hours?: number }, { rejectWithValue }) => {
    try {
      const data = await patientsAPI.getVitals(id, hours);
      return { id, vitals: data.vitals };
    } catch (error: unknown) {
      return rejectWithValue('Failed to fetch vitals');
    }
  }
);

// Slice
const patientsSlice = createSlice({
  name: 'patients',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<PatientFilters>) => {
      state.filters = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    clearSelectedPatient: (state) => {
      state.selectedPatient = null;
    },
    updatePatientInList: (state, action: PayloadAction<Patient>) => {
      const index = state.patients.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.patients[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch patients
      .addCase(fetchPatients.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPatients.fulfilled, (state, action) => {
        state.isLoading = false;
        state.patients = action.payload.data;
        state.pagination = action.payload.pagination || null;
      })
      .addCase(fetchPatients.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch patient by ID
      .addCase(fetchPatientById.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchPatientById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedPatient = action.payload;
      })
      .addCase(fetchPatientById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch vitals
      .addCase(fetchPatientVitals.pending, (state) => {
        state.isLoadingVitals = true;
      })
      .addCase(fetchPatientVitals.fulfilled, (state, action) => {
        state.isLoadingVitals = false;
        state.vitals[action.payload.id] = action.payload.vitals;
      })
      .addCase(fetchPatientVitals.rejected, (state) => {
        state.isLoadingVitals = false;
      });
  },
});

// Selectors
export const selectPatients = (state: RootState) => state.patients.patients;
export const selectSelectedPatient = (state: RootState) => state.patients.selectedPatient;
export const selectPatientVitals = (id: string) => (state: RootState) => state.patients.vitals[id] || [];
export const selectPatientsLoading = (state: RootState) => state.patients.isLoading;
export const selectVitalsLoading = (state: RootState) => state.patients.isLoadingVitals;
export const selectPatientsPagination = (state: RootState) => state.patients.pagination;
export const selectPatientsFilters = (state: RootState) => state.patients.filters;

export const { setFilters, clearFilters, clearSelectedPatient, updatePatientInList } = patientsSlice.actions;
export default patientsSlice.reducer;
