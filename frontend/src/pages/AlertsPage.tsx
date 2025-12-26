import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ExclamationTriangleIcon, CheckIcon, XMarkIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchAlerts, acknowledgeAlert, resolveAlert, selectAlerts, selectAlertsSummary, selectAlertsLoading } from '../store/slices/alertsSlice';
import { cn, formatRelativeTime, getAlertColor, getAlertBgColor, capitalize } from '../utils';
import type { AlertSeverity, AlertStatus } from '../types';

const severityOptions: AlertSeverity[] = ['critical', 'high', 'medium', 'low'];
const statusOptions: AlertStatus[] = ['active', 'acknowledged', 'resolved'];

export default function AlertsPage() {
  const dispatch = useAppDispatch();
  const alerts = useAppSelector(selectAlerts);
  const summary = useAppSelector(selectAlertsSummary);
  const isLoading = useAppSelector(selectAlertsLoading);
  
  const [severityFilter, setSeverityFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    dispatch(fetchAlerts({ limit: 50, severity: severityFilter || undefined, status: statusFilter || undefined }));
  }, [dispatch, severityFilter, statusFilter]);

  const handleAcknowledge = (id: string) => dispatch(acknowledgeAlert(id));
  const handleResolve = (id: string) => dispatch(resolveAlert({ id }));

  const summaryCards = [
    { label: 'Critical', value: summary.critical, color: 'danger' },
    { label: 'High', value: summary.high, color: 'warning' },
    { label: 'Medium', value: summary.medium, color: 'primary' },
    { label: 'Low', value: summary.low, color: 'slate' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {summaryCards.map((card) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={cn('glass-card p-4 text-center border-t-2', card.color === 'danger' && 'border-t-rose-500', card.color === 'warning' && 'border-t-amber-500', card.color === 'primary' && 'border-t-blue-500', card.color === 'slate' && 'border-t-slate-500')}>
            <p className="text-3xl font-bold text-white">{card.value}</p>
            <p className="text-sm text-slate-400">{card.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4">
        <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} className="select w-40">
          <option value="">All Severities</option>
          {severityOptions.map(s => <option key={s} value={s}>{capitalize(s)}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select w-40">
          <option value="">All Statuses</option>
          {statusOptions.map(s => <option key={s} value={s}>{capitalize(s)}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><div className="loading-spinner" /></div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert, i) => (
            <motion.div key={alert.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className={cn('alert-item', alert.severity)}>
              <div className={cn('alert-icon', alert.severity)}>
                <ExclamationTriangleIcon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className={cn('font-semibold', getAlertColor(alert.severity))}>{alert.title}</p>
                    <p className="text-sm text-slate-400 mt-1">{alert.message}</p>
                    {alert.patient_name && <p className="text-xs text-slate-500 mt-2">{alert.patient_name} • {alert.patient_room}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs text-slate-500">{formatRelativeTime(alert.created_at)}</span>
                    <span className={cn('badge', alert.status === 'active' ? 'badge-danger' : alert.status === 'acknowledged' ? 'badge-warning' : 'badge-success')}>{capitalize(alert.status)}</span>
                  </div>
                </div>
                {alert.status === 'active' && (
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => handleAcknowledge(alert.id)} className="btn-secondary text-xs py-1.5"><CheckIcon className="w-4 h-4" /> Acknowledge</button>
                    <button onClick={() => handleResolve(alert.id)} className="btn-success text-xs py-1.5"><XMarkIcon className="w-4 h-4" /> Resolve</button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {alerts.length === 0 && <p className="text-center text-slate-500 py-12">No alerts found</p>}
        </div>
      )}
    </div>
  );
}
