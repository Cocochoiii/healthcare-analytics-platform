/**
 * MedSync Pro - API Service Layer
 * 100% DEMO MODE - Works without backend
 */

import type { 
  AuthResponse, 
  LoginCredentials, 
  Patient, 
  VitalSigns, 
  Alert, 
  DashboardMetrics,
  Report,
  ApiResponse,
  User,
} from '../types';
import { storage } from '../utils';

// ==================== MOCK DATA ====================

const MOCK_USERS: Record<string, { password: string; user: User }> = {
  'admin@medsync.com': {
    password: 'admin123',
    user: { id: 'usr_001', email: 'admin@medsync.com', first_name: 'Sarah', last_name: 'Mitchell', role: 'admin', department: 'Administration', permissions: ['read:all', 'write:all', 'admin:all'], created_at: '2024-01-01T00:00:00Z' }
  },
  'dr.chen@medsync.com': {
    password: 'doctor123',
    user: { id: 'usr_002', email: 'dr.chen@medsync.com', first_name: 'Michael', last_name: 'Chen', role: 'physician', department: 'Cardiology', permissions: ['read:patients', 'write:patients'], created_at: '2024-01-15T00:00:00Z' }
  },
  'nurse.wilson@medsync.com': {
    password: 'nurse123',
    user: { id: 'usr_003', email: 'nurse.wilson@medsync.com', first_name: 'Emily', last_name: 'Wilson', role: 'nurse', department: 'ICU', permissions: ['read:patients', 'read:vitals'], created_at: '2024-02-01T00:00:00Z' }
  },
};

const generateMockPatients = (): Patient[] => {
  const firstNames = ['James', 'Maria', 'Robert', 'Elizabeth', 'William', 'Sarah', 'Michael', 'Jennifer', 'David', 'Linda', 'Richard', 'Susan', 'Joseph', 'Karen', 'Thomas'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson'];
  const departments = ['Cardiology', 'Neurology', 'Orthopedics', 'Pulmonology', 'Emergency', 'ICU', 'Oncology', 'Pediatrics'];
  const diagnoses = ['Acute Myocardial Infarction', 'Pneumonia', 'COPD Exacerbation', 'Ischemic Stroke', 'Hip Fracture', 'Diabetic Ketoacidosis', 'Sepsis', 'Heart Failure', 'Atrial Fibrillation', 'Pulmonary Embolism'];
  const physicians = ['Dr. Chen', 'Dr. Williams', 'Dr. Patel', 'Dr. Kim', 'Dr. Rodriguez', 'Dr. Thompson', 'Dr. Garcia'];

  return Array.from({ length: 100 }, (_, i) => {
    const riskScore = Math.random();
    const riskLevel = riskScore > 0.75 ? 'critical' : riskScore > 0.5 ? 'high' : riskScore > 0.25 ? 'medium' : 'low';
    const status = riskScore > 0.75 ? 'critical' : riskScore > 0.5 ? 'warning' : riskScore > 0.3 ? 'monitoring' : 'stable';
    const dept = departments[i % departments.length];
    
    return {
      id: `pat_${String(i + 1).padStart(6, '0')}`,
      mrn: `MRN-${100000 + i}`,
      first_name: firstNames[i % firstNames.length],
      last_name: lastNames[Math.floor(i / 2) % lastNames.length],
      date_of_birth: `${1940 + Math.floor(Math.random() * 60)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      age: 25 + Math.floor(Math.random() * 60),
      gender: i % 2 === 0 ? 'male' : 'female',
      blood_type: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'][i % 8],
      department: dept,
      room: `${dept.slice(0, 3).toUpperCase()}-${100 + (i % 50)}`,
      bed: ['A', 'B', 'C', 'D'][i % 4],
      status: status as Patient['status'],
      risk_score: Math.round(riskScore * 10000) / 10000,
      risk_level: riskLevel as Patient['risk_level'],
      primary_diagnosis: diagnoses[i % diagnoses.length],
      attending_physician: physicians[i % physicians.length],
      admission_date: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
    };
  });
};

const generateMockAlerts = (): Alert[] => {
  const templates = [
    { category: 'vital_sign', title: 'Heart Rate Elevated', message: 'Heart rate exceeded 120 bpm threshold for 5 minutes' },
    { category: 'vital_sign', title: 'Low Oxygen Saturation', message: 'SpO2 dropped below 92% - immediate attention required' },
    { category: 'vital_sign', title: 'Hypertensive Crisis', message: 'Systolic BP exceeds 180 mmHg - urgent intervention needed' },
    { category: 'vital_sign', title: 'Bradycardia Detected', message: 'Heart rate below 50 bpm for extended period' },
    { category: 'medication', title: 'Medication Due', message: 'Scheduled medication pending administration for 30+ minutes' },
    { category: 'medication', title: 'Drug Interaction Warning', message: 'Potential interaction detected with current medications' },
    { category: 'lab_result', title: 'Critical Lab Value', message: 'Lab results require immediate physician review' },
    { category: 'lab_result', title: 'Abnormal Potassium Level', message: 'K+ level outside normal range - 5.8 mEq/L' },
    { category: 'clinical', title: 'Deterioration Warning', message: 'ML model predicts 78% probability of deterioration in next 4 hours' },
    { category: 'fall_risk', title: 'Fall Risk Alert', message: 'Patient attempted to leave bed without assistance' },
  ];
  const names = ['John Smith', 'Maria Garcia', 'Robert Johnson', 'Elizabeth Wilson', 'James Brown', 'Sarah Davis', 'Michael Miller'];
  const rooms = ['ICU-101', 'ICU-102', 'ICU-103', 'CAR-201', 'CAR-202', 'NEU-301', 'NEU-302', 'PUL-401', 'EMR-501'];

  return Array.from({ length: 50 }, (_, i) => {
    const template = templates[i % templates.length];
    const severities: Alert['severity'][] = ['critical', 'high', 'medium', 'low'];
    const severity = severities[Math.floor(Math.random() * 4)];
    const statusRand = Math.random();
    const status: Alert['status'] = statusRand < 0.6 ? 'active' : statusRand < 0.8 ? 'acknowledged' : 'resolved';

    return {
      id: `alert_${String(i + 1).padStart(6, '0')}`,
      patient_id: `pat_${String(Math.floor(Math.random() * 100) + 1).padStart(6, '0')}`,
      patient_name: names[Math.floor(Math.random() * names.length)],
      patient_room: rooms[Math.floor(Math.random() * rooms.length)],
      severity,
      status,
      category: template.category as Alert['category'],
      title: template.title,
      message: template.message,
      created_at: new Date(Date.now() - Math.random() * 72 * 60 * 60 * 1000).toISOString(),
      acknowledged_at: status !== 'active' ? new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString() : undefined,
      resolved_at: status === 'resolved' ? new Date(Date.now() - Math.random() * 12 * 60 * 60 * 1000).toISOString() : undefined,
    };
  }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
};

const generateMockVitals = (patientId: string, hours: number): VitalSigns[] => {
  return Array.from({ length: hours }, (_, i) => {
    const hr = 65 + Math.floor(Math.random() * 35);
    const sys = 110 + Math.floor(Math.random() * 30);
    const dia = 65 + Math.floor(Math.random() * 20);
    const temp = 97.0 + Math.random() * 3;
    const spo2 = 92 + Math.floor(Math.random() * 8);
    const rr = 12 + Math.floor(Math.random() * 8);
    
    return {
      id: `vital_${patientId}_${i}`,
      patient_id: patientId,
      timestamp: new Date(Date.now() - (hours - i) * 60 * 60 * 1000).toISOString(),
      heart_rate: { value: hr, unit: 'bpm', status: hr > 100 ? 'high' : hr < 60 ? 'low' : 'normal' },
      blood_pressure_systolic: { value: sys, unit: 'mmHg', status: sys > 140 ? 'high' : sys < 90 ? 'low' : 'normal' },
      blood_pressure_diastolic: { value: dia, unit: 'mmHg', status: dia > 90 ? 'high' : dia < 60 ? 'low' : 'normal' },
      temperature: { value: Math.round(temp * 10) / 10, unit: '°F', status: temp > 99.5 ? 'high' : temp < 97 ? 'low' : 'normal' },
      respiratory_rate: { value: rr, unit: '/min', status: rr > 20 ? 'high' : rr < 12 ? 'low' : 'normal' },
      oxygen_saturation: { value: spo2, unit: '%', status: spo2 < 94 ? 'low' : 'normal' },
    };
  });
};

const generateMockDashboard = (): DashboardMetrics => {
  const genTrend = (days: number, base: number, variance: number) =>
    Array.from({ length: days }, (_, i) => ({
      date: new Date(Date.now() - (days - 1 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      value: base + Math.floor(Math.random() * variance * 2) - variance,
    }));

  return {
    timestamp: new Date().toISOString(),
    patients: {
      total: 127,
      critical: 8,
      high_risk: 23,
      stable: 64,
      monitoring: 32,
      avg_risk_score: 0.38,
      bed_occupancy: 0.82,
    },
    alerts: {
      total_active: 18,
      by_severity: { critical: 3, high: 5, medium: 7, low: 3 },
      avg_response_time_min: 4.2,
      escalation_rate: 0.11,
    },
    departments: [
      { id: 'cardiology', name: 'Cardiology', patient_count: 24, critical_count: 3, bed_capacity: 30, occupancy_rate: 0.8, avg_risk_score: 0.45 },
      { id: 'icu', name: 'ICU', patient_count: 18, critical_count: 5, bed_capacity: 20, occupancy_rate: 0.9, avg_risk_score: 0.62 },
      { id: 'neurology', name: 'Neurology', patient_count: 22, critical_count: 2, bed_capacity: 28, occupancy_rate: 0.78, avg_risk_score: 0.38 },
      { id: 'pulmonology', name: 'Pulmonology', patient_count: 19, critical_count: 2, bed_capacity: 25, occupancy_rate: 0.76, avg_risk_score: 0.41 },
      { id: 'emergency', name: 'Emergency', patient_count: 28, critical_count: 4, bed_capacity: 35, occupancy_rate: 0.8, avg_risk_score: 0.52 },
      { id: 'oncology', name: 'Oncology', patient_count: 16, critical_count: 1, bed_capacity: 22, occupancy_rate: 0.73, avg_risk_score: 0.35 },
    ],
    trends: {
      admissions: genTrend(30, 18, 8),
      discharges: genTrend(30, 15, 6),
      risk_scores: genTrend(30, 38, 10).map(d => ({ ...d, value: d.value / 100 })),
      alerts: genTrend(30, 45, 20),
    },
    predictions: {
      readmission_risk: 0.09,
      capacity_forecast: [0.82, 0.85, 0.83, 0.88, 0.84, 0.81, 0.79],
      high_risk_patients_next_24h: 11,
    },
    performance: {
      vital_compliance_rate: 0.94,
      avg_length_of_stay_days: 4.2,
      readings_per_hour: 720,
    },
  };
};

// Cache mock data for consistency
let MOCK_PATIENTS: Patient[] | null = null;
let MOCK_ALERTS: Alert[] | null = null;

const getMockPatients = () => {
  if (!MOCK_PATIENTS) MOCK_PATIENTS = generateMockPatients();
  return MOCK_PATIENTS;
};

const getMockAlerts = () => {
  if (!MOCK_ALERTS) MOCK_ALERTS = generateMockAlerts();
  return MOCK_ALERTS;
};

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// ==================== Auth API ====================

export const authAPI = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    console.log('🔐 Demo Login:', credentials.email);
    await delay(600);
    
    const mockUser = MOCK_USERS[credentials.email.toLowerCase()];
    if (!mockUser || mockUser.password !== credentials.password) {
      throw new Error('Invalid email or password');
    }
    
    const response: AuthResponse = {
      access_token: 'demo_token_' + Date.now(),
      refresh_token: 'demo_refresh_' + Date.now(),
      token_type: 'Bearer',
      expires_in: 3600,
      user: mockUser.user,
    };
    
    storage.set('access_token', response.access_token);
    storage.set('refresh_token', response.refresh_token);
    storage.set('user', response.user);
    
    console.log('✅ Login successful:', response.user.first_name);
    return response;
  },
  
  logout: async (): Promise<void> => {
    storage.remove('access_token');
    storage.remove('refresh_token');
    storage.remove('user');
    console.log('👋 Logged out');
  },
  
  getMe: async (): Promise<User> => {
    await delay(200);
    const user = storage.get<User>('user');
    if (user) return user;
    throw new Error('Not authenticated');
  },
  
  refreshToken: async (): Promise<{ access_token: string }> => {
    const token = 'demo_token_refreshed_' + Date.now();
    storage.set('access_token', token);
    return { access_token: token };
  },
};

// ==================== Patients API ====================

export interface PatientQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  risk_level?: string;
  department?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export const patientsAPI = {
  getAll: async (params: PatientQueryParams = {}): Promise<ApiResponse<Patient[]>> => {
    await delay(400);
    let patients = [...getMockPatients()];
    
    // Apply filters
    if (params.search) {
      const s = params.search.toLowerCase();
      patients = patients.filter(p => 
        p.first_name.toLowerCase().includes(s) || 
        p.last_name.toLowerCase().includes(s) ||
        p.mrn.toLowerCase().includes(s)
      );
    }
    if (params.status) patients = patients.filter(p => p.status === params.status);
    if (params.risk_level) patients = patients.filter(p => p.risk_level === params.risk_level);
    if (params.department) patients = patients.filter(p => p.department === params.department);
    
    // Sort
    if (params.sort_by) {
      const key = params.sort_by as keyof Patient;
      patients.sort((a, b) => {
        const aVal = a[key];
        const bVal = b[key];
        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return params.sort_order === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }
        return 0;
      });
    }
    
    // Paginate
    const page = params.page || 1;
    const limit = params.limit || 20;
    const total = patients.length;
    const start = (page - 1) * limit;
    
    return {
      data: patients.slice(start, start + limit),
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
        has_next: start + limit < total,
        has_prev: page > 1,
      },
    };
  },
  
  getById: async (id: string): Promise<Patient> => {
    await delay(300);
    const patient = getMockPatients().find(p => p.id === id);
    if (!patient) throw new Error('Patient not found');
    return patient;
  },
  
  getVitals: async (id: string, hours = 24): Promise<{ vitals: VitalSigns[] }> => {
    await delay(300);
    return { vitals: generateMockVitals(id, hours) };
  },
};

// ==================== Alerts API ====================

export interface AlertQueryParams {
  page?: number;
  limit?: number;
  severity?: string;
  status?: string;
  category?: string;
}

export const alertsAPI = {
  getAll: async (params: AlertQueryParams = {}): Promise<ApiResponse<Alert[]>> => {
    await delay(400);
    let alerts = [...getMockAlerts()];
    
    if (params.severity) alerts = alerts.filter(a => a.severity === params.severity);
    if (params.status) alerts = alerts.filter(a => a.status === params.status);
    if (params.category) alerts = alerts.filter(a => a.category === params.category);
    
    const page = params.page || 1;
    const limit = params.limit || 20;
    const total = alerts.length;
    const start = (page - 1) * limit;
    
    const allAlerts = getMockAlerts();
    const summary = {
      critical: allAlerts.filter(a => a.severity === 'critical' && a.status === 'active').length,
      high: allAlerts.filter(a => a.severity === 'high' && a.status === 'active').length,
      medium: allAlerts.filter(a => a.severity === 'medium' && a.status === 'active').length,
      low: allAlerts.filter(a => a.severity === 'low' && a.status === 'active').length,
      total_active: allAlerts.filter(a => a.status === 'active').length,
    };
    
    return {
      data: alerts.slice(start, start + limit),
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
        has_next: start + limit < total,
        has_prev: page > 1,
      },
      meta: { summary },
    };
  },
  
  acknowledge: async (id: string): Promise<Alert> => {
    await delay(300);
    const alerts = getMockAlerts();
    const alert = alerts.find(a => a.id === id);
    if (alert) {
      alert.status = 'acknowledged';
      alert.acknowledged_at = new Date().toISOString();
    }
    return alert!;
  },
  
  resolve: async (id: string, _notes?: string): Promise<Alert> => {
    await delay(300);
    const alerts = getMockAlerts();
    const alert = alerts.find(a => a.id === id);
    if (alert) {
      alert.status = 'resolved';
      alert.resolved_at = new Date().toISOString();
    }
    return alert!;
  },
};

// ==================== Analytics API ====================

export const analyticsAPI = {
  getDashboard: async (): Promise<DashboardMetrics> => {
    await delay(500);
    return generateMockDashboard();
  },
  
  getRealtime: async (): Promise<Record<string, unknown>> => {
    await delay(200);
    return {
      timestamp: new Date().toISOString(),
      active_monitoring: 89,
      vitals_per_minute: 52,
      pending_alerts: getMockAlerts().filter(a => a.status === 'active').length,
      system_load: 0.35 + Math.random() * 0.2,
      data_points_today: 195000 + Math.floor(Math.random() * 10000),
    };
  },
};

// ==================== Departments API ====================

export const departmentsAPI = {
  getAll: async (): Promise<Array<Record<string, unknown>>> => {
    await delay(300);
    return generateMockDashboard().departments;
  },
};

// ==================== Reports API ====================

export const reportsAPI = {
  getAll: async (): Promise<Report[]> => {
    await delay(300);
    return [
      { id: 'rpt_001', name: 'Daily Operations Summary', type: 'daily', status: 'completed', format: 'pdf', progress: 100, size_bytes: 245000, generated_by: 'System', created_at: new Date().toISOString(), completed_at: new Date().toISOString() },
      { id: 'rpt_002', name: 'Weekly Analytics Report', type: 'weekly', status: 'completed', format: 'pdf', progress: 100, size_bytes: 1250000, generated_by: 'Dr. Chen', created_at: new Date(Date.now() - 86400000).toISOString(), completed_at: new Date(Date.now() - 86400000).toISOString() },
      { id: 'rpt_003', name: 'Monthly Performance Review', type: 'monthly', status: 'processing', format: 'excel', progress: 65, generated_by: 'Admin', created_at: new Date().toISOString() },
    ] as Report[];
  },
  
  generate: async (_type: string, _format: string): Promise<{ id: string; status: string }> => {
    await delay(500);
    return { id: `rpt_${Date.now()}`, status: 'queued' };
  },
};

// ==================== Health API ====================

export const healthAPI = {
  check: async (): Promise<{ status: string }> => {
    return { status: 'healthy (demo mode)' };
  },
};

// Export empty default for compatibility
export default {};
