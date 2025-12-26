import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftIcon, HeartIcon, ExclamationTriangleIcon, PhoneIcon } from '@heroicons/react/24/outline';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchPatientById, fetchPatientVitals, selectSelectedPatient, selectPatientVitals, selectPatientsLoading } from '../store/slices/patientsSlice';
import { cn, formatDate, formatDateTime, getRiskColor, getRiskBgColor, getPatientStatusColor, getPatientStatusBg, capitalize, getVitalColor } from '../utils';

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const patient = useAppSelector(selectSelectedPatient);
  const vitals = useAppSelector(selectPatientVitals(id || ''));
  const isLoading = useAppSelector(selectPatientsLoading);

  useEffect(() => {
    if (id) {
      dispatch(fetchPatientById(id));
      dispatch(fetchPatientVitals({ id, hours: 24 }));
    }
  }, [dispatch, id]);

  if (isLoading || !patient) {
    return <div className="flex items-center justify-center min-h-[60vh]"><div className="loading-spinner" /></div>;
  }

  const latestVitals = vitals[vitals.length - 1];
  const vitalCards = latestVitals ? [
    { label: 'Heart Rate', value: latestVitals.heart_rate.value, unit: 'bpm', status: latestVitals.heart_rate.status, icon: '❤️' },
    { label: 'Blood Pressure', value: `${latestVitals.blood_pressure_systolic.value}/${latestVitals.blood_pressure_diastolic.value}`, unit: 'mmHg', status: latestVitals.blood_pressure_systolic.status, icon: '🩺' },
    { label: 'SpO₂', value: latestVitals.oxygen_saturation.value, unit: '%', status: latestVitals.oxygen_saturation.status, icon: '💨' },
    { label: 'Temperature', value: latestVitals.temperature.value, unit: '°F', status: latestVitals.temperature.status, icon: '🌡️' },
  ] : [];

  const chartData = vitals.slice(-12).map((v, i) => ({
    time: `${i * 2}h`,
    hr: v.heart_rate.value,
    spo2: v.oxygen_saturation.value,
    sys: v.blood_pressure_systolic.value,
  }));

  return (
    <div className="space-y-6">
      <Link to="/patients" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
        <ArrowLeftIcon className="w-4 h-4" /> Back to Patients
      </Link>

      <div className="glass-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-xl">
              {patient.first_name[0]}{patient.last_name[0]}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{patient.first_name} {patient.last_name}</h1>
              <p className="text-slate-400">{patient.mrn} • {patient.department}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={cn('badge', getPatientStatusBg(patient.status), getPatientStatusColor(patient.status))}>{capitalize(patient.status)}</span>
            <span className={cn('badge', getRiskBgColor(patient.risk_level), getRiskColor(patient.risk_level))}>Risk: {Math.round(patient.risk_score * 100)}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Patient Information</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-400">Age</span><span className="text-white">{patient.age} years</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Gender</span><span className="text-white">{capitalize(patient.gender)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Blood Type</span><span className="text-white">{patient.blood_type || 'N/A'}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Room</span><span className="text-white">{patient.room}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Admitted</span><span className="text-white">{formatDate(patient.admission_date)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Physician</span><span className="text-white">{patient.attending_physician}</span></div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-4">Real-time Vitals</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {vitalCards.map((vital) => (
              <div key={vital.label} className="vital-card">
                <div className="text-2xl mb-2">{vital.icon}</div>
                <div className={cn('vital-value', vital.status)}>{vital.value}</div>
                <div className="text-xs text-slate-500">{vital.unit}</div>
                <div className="vital-label">{vital.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="chart-container">
        <h3 className="chart-title">Vital Signs Trend</h3>
        <p className="chart-subtitle">24-hour history</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.95)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '12px' }} />
              <Line type="monotone" dataKey="hr" stroke="#f43f5e" strokeWidth={2} dot={false} name="Heart Rate" />
              <Line type="monotone" dataKey="spo2" stroke="#06b6d4" strokeWidth={2} dot={false} name="SpO2" />
              <Line type="monotone" dataKey="sys" stroke="#3b82f6" strokeWidth={2} dot={false} name="Systolic BP" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Diagnosis</h3>
        <div className="flex items-start gap-3">
          <ExclamationTriangleIcon className="w-5 h-5 text-amber-400 mt-0.5" />
          <div>
            <p className="text-white font-medium">{patient.primary_diagnosis}</p>
            <p className="text-sm text-slate-400 mt-1">Primary Diagnosis</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
