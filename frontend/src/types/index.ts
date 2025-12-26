/**
 * MedSync Pro - Enterprise Type Definitions
 * Comprehensive type system for healthcare analytics
 */

// ==================== Base Types ====================

export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface ApiResponse<T> {
  data: T;
  pagination?: Pagination;
  meta?: Record<string, unknown>;
}

export interface ApiError {
  code: number;
  message: string;
  details?: Record<string, unknown>;
  timestamp: string;
  request_id?: string;
}

// ==================== Auth Types ====================

export type UserRole = 'admin' | 'physician' | 'nurse' | 'technician' | 'analyst' | 'viewer';

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  department?: string;
  permissions: string[];
  avatar_url?: string;
  created_at: string;
  last_login?: string;
}

export interface AuthState {
  user: User | null;
  access_token: string | null;
  refresh_token: string | null;
  is_authenticated: boolean;
  is_loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  remember_me?: boolean;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

// ==================== Patient Types ====================

export type PatientStatus = 'stable' | 'monitoring' | 'warning' | 'critical' | 'discharged';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type Gender = 'male' | 'female' | 'other';

export interface Patient extends BaseEntity {
  mrn: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  age: number;
  gender: Gender;
  blood_type?: string;
  department: string;
  room: string;
  bed?: string;
  status: PatientStatus;
  risk_score: number;
  risk_level: RiskLevel;
  primary_diagnosis: string;
  secondary_diagnoses?: string[];
  attending_physician: string;
  admission_date: string;
  expected_discharge?: string;
  insurance?: string;
  allergies?: Allergy[];
  medications?: Medication[];
  emergency_contact?: EmergencyContact;
  vitals?: VitalSigns;
}

export interface Allergy {
  id: string;
  allergen: string;
  severity: 'mild' | 'moderate' | 'severe';
  reaction?: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  route: string;
  start_date: string;
  end_date?: string;
  prescribed_by: string;
  is_active: boolean;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email?: string;
}

// ==================== Vital Signs Types ====================

export type VitalStatus = 'normal' | 'low' | 'high' | 'critical';

export interface VitalReading {
  value: number;
  unit: string;
  status: VitalStatus;
  timestamp?: string;
}

export interface VitalSigns {
  id: string;
  patient_id: string;
  timestamp: string;
  heart_rate: VitalReading;
  blood_pressure_systolic: VitalReading;
  blood_pressure_diastolic: VitalReading;
  temperature: VitalReading;
  respiratory_rate: VitalReading;
  oxygen_saturation: VitalReading;
  pain_level?: number;
  recorded_by?: string;
}

// ==================== Alert Types ====================

export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved' | 'escalated';
export type AlertCategory = 'vital_sign' | 'medication' | 'lab_result' | 'fall_risk' | 'clinical' | 'system';

export interface Alert extends BaseEntity {
  patient_id?: string;
  patient_name?: string;
  patient_room?: string;
  severity: AlertSeverity;
  status: AlertStatus;
  category: AlertCategory;
  title: string;
  message: string;
  acknowledged_at?: string;
  acknowledged_by?: string;
  resolved_at?: string;
  resolved_by?: string;
  resolution_notes?: string;
}

export interface AlertFilter {
  severity?: AlertSeverity[];
  status?: AlertStatus[];
  category?: AlertCategory[];
  patient_id?: string;
  date_from?: string;
  date_to?: string;
}

// ==================== Analytics Types ====================

export interface DashboardMetrics {
  timestamp: string;
  patients: PatientMetrics;
  alerts: AlertMetrics;
  departments: DepartmentMetrics[];
  trends: TrendData;
  predictions: PredictionMetrics;
  performance: PerformanceMetrics;
}

export interface PatientMetrics {
  total: number;
  critical: number;
  high_risk: number;
  stable: number;
  monitoring: number;
  avg_risk_score: number;
  bed_occupancy: number;
}

export interface AlertMetrics {
  total_active: number;
  by_severity: Record<AlertSeverity, number>;
  avg_response_time_min: number;
  escalation_rate: number;
}

export interface DepartmentMetrics {
  id: string;
  name: string;
  patient_count: number;
  critical_count: number;
  bed_capacity: number;
  occupancy_rate: number;
  avg_risk_score: number;
  staff_count?: number;
}

export interface TrendData {
  admissions: TimeSeriesPoint[];
  discharges: TimeSeriesPoint[];
  risk_scores: TimeSeriesPoint[];
  alerts: TimeSeriesPoint[];
}

export interface TimeSeriesPoint {
  date: string;
  value: number;
  label?: string;
}

export interface PredictionMetrics {
  readmission_risk: number;
  capacity_forecast: number[];
  high_risk_patients_next_24h: number;
}

export interface PerformanceMetrics {
  vital_compliance_rate: number;
  avg_length_of_stay_days: number;
  readings_per_hour: number;
}

// ==================== Report Types ====================

export type ReportType = 'daily' | 'weekly' | 'monthly' | 'custom';
export type ReportStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type ReportFormat = 'pdf' | 'excel' | 'csv';

export interface Report extends BaseEntity {
  name: string;
  type: ReportType;
  status: ReportStatus;
  format: ReportFormat;
  progress?: number;
  file_url?: string;
  size_bytes?: number;
  generated_by: string;
  completed_at?: string;
  error?: string;
}

// ==================== UI State Types ====================

export interface UIState {
  sidebar: {
    is_open: boolean;
    is_collapsed: boolean;
  };
  theme: 'dark' | 'light' | 'system';
  notifications: Notification[];
  modals: Record<string, boolean>;
  loading: Record<string, boolean>;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  timestamp: string;
}

// ==================== Filter & Sort Types ====================

export interface PatientFilters {
  search?: string;
  status?: PatientStatus[];
  risk_level?: RiskLevel[];
  department?: string[];
  physician?: string;
}

export interface SortConfig {
  field: string;
  order: 'asc' | 'desc';
}

// ==================== WebSocket Types ====================

export type WSMessageType = 
  | 'vital_update'
  | 'alert_created'
  | 'alert_updated'
  | 'patient_updated'
  | 'system_notification'
  | 'heartbeat';

export interface WSMessage<T = unknown> {
  type: WSMessageType;
  payload: T;
  timestamp: string;
  correlation_id?: string;
}
