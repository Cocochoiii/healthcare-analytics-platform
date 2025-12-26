-- MedSync Pro Database Initialization
-- Enterprise Healthcare Analytics Platform

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'viewer',
    department VARCHAR(100),
    permissions TEXT[] DEFAULT '{}',
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Patients table
CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mrn VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(20) NOT NULL,
    blood_type VARCHAR(10),
    department VARCHAR(100) NOT NULL,
    room VARCHAR(50) NOT NULL,
    bed VARCHAR(10),
    status VARCHAR(50) NOT NULL DEFAULT 'stable',
    risk_score DECIMAL(5,4) DEFAULT 0.0,
    risk_level VARCHAR(20) DEFAULT 'low',
    primary_diagnosis TEXT,
    attending_physician VARCHAR(200),
    admission_date TIMESTAMP WITH TIME ZONE NOT NULL,
    expected_discharge TIMESTAMP WITH TIME ZONE,
    insurance VARCHAR(200),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Vital signs table (time-series optimized)
CREATE TABLE IF NOT EXISTS vital_signs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    heart_rate INTEGER,
    blood_pressure_systolic INTEGER,
    blood_pressure_diastolic INTEGER,
    temperature DECIMAL(4,1),
    respiratory_rate INTEGER,
    oxygen_saturation INTEGER,
    pain_level INTEGER,
    recorded_by UUID REFERENCES users(id),
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
    severity VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    category VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    acknowledged_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by UUID REFERENCES users(id),
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_patients_department ON patients(department);
CREATE INDEX IF NOT EXISTS idx_patients_status ON patients(status);
CREATE INDEX IF NOT EXISTS idx_patients_risk_level ON patients(risk_level);
CREATE INDEX IF NOT EXISTS idx_vital_signs_patient_id ON vital_signs(patient_id);
CREATE INDEX IF NOT EXISTS idx_vital_signs_recorded_at ON vital_signs(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts(status);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at DESC);

-- Demo users (passwords: admin123, doctor123, nurse123)
INSERT INTO users (email, password_hash, first_name, last_name, role, department, permissions) VALUES
('admin@medsync.com', crypt('admin123', gen_salt('bf')), 'Sarah', 'Mitchell', 'admin', 'Administration', ARRAY['read:all', 'write:all', 'admin:all']),
('dr.chen@medsync.com', crypt('doctor123', gen_salt('bf')), 'Michael', 'Chen', 'physician', 'Cardiology', ARRAY['read:patients', 'write:patients', 'read:vitals', 'write:vitals']),
('nurse.wilson@medsync.com', crypt('nurse123', gen_salt('bf')), 'Emily', 'Wilson', 'nurse', 'ICU', ARRAY['read:patients', 'read:vitals', 'write:vitals'])
ON CONFLICT (email) DO NOTHING;

-- Sample patients
INSERT INTO patients (mrn, first_name, last_name, date_of_birth, gender, blood_type, department, room, status, risk_score, risk_level, primary_diagnosis, attending_physician, admission_date) VALUES
('MRN-100001', 'John', 'Smith', '1965-03-15', 'male', 'O+', 'Cardiology', 'CAR-201', 'monitoring', 0.65, 'high', 'Acute Myocardial Infarction', 'Dr. Chen', NOW() - INTERVAL '3 days'),
('MRN-100002', 'Maria', 'Garcia', '1978-07-22', 'female', 'A+', 'ICU', 'ICU-105', 'critical', 0.85, 'critical', 'Sepsis', 'Dr. Williams', NOW() - INTERVAL '1 day'),
('MRN-100003', 'Robert', 'Johnson', '1952-11-08', 'male', 'B-', 'Neurology', 'NEU-302', 'stable', 0.25, 'low', 'Ischemic Stroke - Recovered', 'Dr. Patel', NOW() - INTERVAL '7 days'),
('MRN-100004', 'Elizabeth', 'Wilson', '1990-04-30', 'female', 'AB+', 'Pulmonology', 'PUL-401', 'warning', 0.55, 'high', 'COPD Exacerbation', 'Dr. Kim', NOW() - INTERVAL '2 days'),
('MRN-100005', 'James', 'Brown', '1945-12-18', 'male', 'O-', 'Orthopedics', 'ORT-502', 'stable', 0.15, 'low', 'Hip Replacement Recovery', 'Dr. Rodriguez', NOW() - INTERVAL '5 days')
ON CONFLICT (mrn) DO NOTHING;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
