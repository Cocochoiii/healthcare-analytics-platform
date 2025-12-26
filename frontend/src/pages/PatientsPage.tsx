import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MagnifyingGlassIcon, FunnelIcon, EyeIcon } from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchPatients, selectPatients, selectPatientsLoading, selectPatientsPagination } from '../store/slices/patientsSlice';
import { cn, formatDate, getRiskColor, getRiskBgColor, getPatientStatusColor, getPatientStatusBg, capitalize } from '../utils';
import type { PatientStatus, RiskLevel } from '../types';

const statusOptions: PatientStatus[] = ['stable', 'monitoring', 'warning', 'critical'];
const riskOptions: RiskLevel[] = ['low', 'medium', 'high', 'critical'];

export default function PatientsPage() {
  const dispatch = useAppDispatch();
  const patients = useAppSelector(selectPatients);
  const isLoading = useAppSelector(selectPatientsLoading);
  const pagination = useAppSelector(selectPatientsPagination);
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [riskFilter, setRiskFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    dispatch(fetchPatients({ page, limit: 20, search: search || undefined, status: statusFilter || undefined, risk_level: riskFilter || undefined }));
  }, [dispatch, page, search, statusFilter, riskFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input type="text" placeholder="Search patients..." value={search} onChange={(e) => setSearch(e.target.value)} className="input input-with-icon" />
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className={cn('btn-secondary', showFilters && 'bg-primary-500/20 border-primary-500/50')}>
          <FunnelIcon className="w-5 h-5" /> Filters
        </button>
      </div>

      {showFilters && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="glass-card p-4 flex flex-wrap gap-4">
          <div>
            <label className="label">Status</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select w-40">
              <option value="">All</option>
              {statusOptions.map(s => <option key={s} value={s}>{capitalize(s)}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Risk Level</label>
            <select value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)} className="select w-40">
              <option value="">All</option>
              {riskOptions.map(r => <option key={r} value={r}>{capitalize(r)}</option>)}
            </select>
          </div>
          <button onClick={() => { setStatusFilter(''); setRiskFilter(''); }} className="btn-ghost self-end">Clear</button>
        </motion.div>
      )}

      <div className="table-container">
        {isLoading ? (
          <div className="flex justify-center py-12"><div className="loading-spinner" /></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th><th>MRN</th><th>Department</th><th>Room</th><th>Status</th><th>Risk</th><th>Diagnosis</th><th>Admitted</th><th></th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient, i) => (
                <motion.tr key={patient.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold text-sm">
                        {patient.first_name[0]}{patient.last_name[0]}
                      </div>
                      <div>
                        <p className="font-medium text-white">{patient.last_name}, {patient.first_name}</p>
                        <p className="text-xs text-slate-500">{patient.age}y • {capitalize(patient.gender)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="font-mono text-xs">{patient.mrn}</td>
                  <td>{patient.department}</td>
                  <td>{patient.room}</td>
                  <td><span className={cn('badge', getPatientStatusBg(patient.status), getPatientStatusColor(patient.status))}>{capitalize(patient.status)}</span></td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className={cn('h-full rounded-full', patient.risk_level === 'critical' ? 'bg-rose-500' : patient.risk_level === 'high' ? 'bg-amber-500' : patient.risk_level === 'medium' ? 'bg-blue-500' : 'bg-emerald-500')} style={{ width: `${patient.risk_score * 100}%` }} />
                      </div>
                      <span className={cn('text-xs', getRiskColor(patient.risk_level))}>{Math.round(patient.risk_score * 100)}%</span>
                    </div>
                  </td>
                  <td className="max-w-[200px] truncate">{patient.primary_diagnosis}</td>
                  <td>{formatDate(patient.admission_date)}</td>
                  <td>
                    <Link to={`/patients/${patient.id}`} className="btn-icon"><EyeIcon className="w-5 h-5" /></Link>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pagination && pagination.total_pages > 1 && (
        <div className="flex justify-center gap-2">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary">Previous</button>
          <span className="px-4 py-2 text-slate-400">Page {page} of {pagination.total_pages}</span>
          <button disabled={page >= pagination.total_pages} onClick={() => setPage(p => p + 1)} className="btn-secondary">Next</button>
        </div>
      )}
    </div>
  );
}
