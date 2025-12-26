import { useState } from 'react';
import { motion } from 'framer-motion';
import { DocumentTextIcon, ArrowDownTrayIcon, ClockIcon, CheckCircleIcon, PlusIcon } from '@heroicons/react/24/outline';
import { cn, formatRelativeTime, formatFileSize } from '../utils';
import type { Report, ReportType, ReportStatus } from '../types';

const mockReports: Report[] = [
  { id: '1', name: 'Daily Operations Summary', type: 'daily', status: 'completed', format: 'pdf', progress: 100, file_url: '#', size_bytes: 245000, generated_by: 'System', completed_at: new Date().toISOString(), created_at: new Date().toISOString() },
  { id: '2', name: 'Weekly Analytics Report', type: 'weekly', status: 'completed', format: 'pdf', progress: 100, file_url: '#', size_bytes: 1250000, generated_by: 'Dr. Chen', completed_at: new Date(Date.now() - 86400000).toISOString(), created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '3', name: 'Monthly Performance Review', type: 'monthly', status: 'processing', format: 'excel', progress: 65, generated_by: 'Admin', created_at: new Date().toISOString() },
  { id: '4', name: 'Patient Outcomes Analysis', type: 'custom', status: 'pending', format: 'pdf', progress: 0, generated_by: 'Dr. Williams', created_at: new Date().toISOString() },
];

const reportTypes: { value: ReportType; label: string }[] = [
  { value: 'daily', label: 'Daily Summary' },
  { value: 'weekly', label: 'Weekly Analytics' },
  { value: 'monthly', label: 'Monthly Performance' },
  { value: 'custom', label: 'Custom Report' },
];

export default function ReportsPage() {
  const [reports] = useState<Report[]>(mockReports);
  const [newReportType, setNewReportType] = useState<ReportType>('daily');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const getStatusBadge = (status: ReportStatus) => {
    const styles: Record<ReportStatus, string> = {
      pending: 'badge-neutral',
      processing: 'badge-warning',
      completed: 'badge-success',
      failed: 'badge-danger',
    };
    return styles[status];
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><PlusIcon className="w-5 h-5" /> Generate New Report</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="label">Report Type</label>
            <select value={newReportType} onChange={(e) => setNewReportType(e.target.value as ReportType)} className="select">
              {reportTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Start Date</label>
            <input type="date" value={dateRange.start} onChange={(e) => setDateRange(p => ({ ...p, start: e.target.value }))} className="input" />
          </div>
          <div>
            <label className="label">End Date</label>
            <input type="date" value={dateRange.end} onChange={(e) => setDateRange(p => ({ ...p, end: e.target.value }))} className="input" />
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full"><DocumentTextIcon className="w-5 h-5" /> Generate</button>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Reports</h3>
        <div className="space-y-4">
          {reports.map((report, i) => (
            <motion.div key={report.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30 border border-slate-700/30 hover:border-slate-600/50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary-500/15"><DocumentTextIcon className="w-6 h-6 text-primary-400" /></div>
                <div>
                  <p className="font-medium text-white">{report.name}</p>
                  <p className="text-sm text-slate-400">{report.format.toUpperCase()} • {report.size_bytes ? formatFileSize(report.size_bytes) : 'Pending'} • {report.generated_by}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={cn('badge', getStatusBadge(report.status))}>{report.status === 'processing' ? `${report.progress}%` : report.status}</span>
                <span className="text-xs text-slate-500">{formatRelativeTime(report.created_at)}</span>
                {report.status === 'completed' && (
                  <button className="btn-secondary text-sm"><ArrowDownTrayIcon className="w-4 h-4" /> Download</button>
                )}
                {report.status === 'processing' && (
                  <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${report.progress}%` }} /></div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
