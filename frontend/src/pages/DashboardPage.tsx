import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { UserGroupIcon, ExclamationTriangleIcon, HeartIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon, BuildingOffice2Icon } from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchDashboardMetrics, selectDashboardMetrics, selectAnalyticsLoading } from '../store/slices/analyticsSlice';
import { fetchAlerts, selectActiveAlerts } from '../store/slices/alertsSlice';
import { cn, formatNumber, formatPercent, formatRelativeTime, getAlertColor } from '../utils';

const COLORS = { primary: '#3b82f6', accent: '#06b6d4', success: '#10b981', warning: '#f59e0b', danger: '#f43f5e' };
const RISK_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#f43f5e'];

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const metrics = useAppSelector(selectDashboardMetrics);
  const isLoading = useAppSelector(selectAnalyticsLoading);
  const activeAlerts = useAppSelector(selectActiveAlerts);

  useEffect(() => {
    dispatch(fetchDashboardMetrics());
    dispatch(fetchAlerts({ limit: 5, status: 'active' }));
    const interval = setInterval(() => dispatch(fetchDashboardMetrics()), 30000);
    return () => clearInterval(interval);
  }, [dispatch]);

  const patientFlowData = useMemo(() => {
    if (!metrics?.trends) return [];
    return metrics.trends.admissions.slice(-14).map((item, i) => ({
      date: item.date.slice(5), admissions: item.value, discharges: metrics.trends.discharges[i]?.value || 0,
    }));
  }, [metrics]);

  const riskDistribution = useMemo(() => {
    if (!metrics?.patients) return [];
    const { total, critical, high_risk, stable } = metrics.patients;
    return [
      { name: 'Low', value: stable, color: RISK_COLORS[0] },
      { name: 'Medium', value: Math.max(10, total - critical - high_risk - stable), color: RISK_COLORS[1] },
      { name: 'High', value: high_risk - critical, color: RISK_COLORS[2] },
      { name: 'Critical', value: critical, color: RISK_COLORS[3] },
    ];
  }, [metrics]);

  const departmentData = useMemo(() => metrics?.departments?.slice(0, 6).map(d => ({
    name: d.name.slice(0, 10), patients: d.patient_count, critical: d.critical_count,
  })) || [], [metrics]);

  if (isLoading && !metrics) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loading-spinner" /></div>;

  const stats = [
    { label: 'Total Patients', value: metrics?.patients?.total || 0, icon: UserGroupIcon, change: 8.5, color: 'primary' },
    { label: 'Critical Patients', value: metrics?.patients?.critical || 0, icon: HeartIcon, change: -2.3, color: 'danger' },
    { label: 'Active Alerts', value: metrics?.alerts?.total_active || 0, icon: ExclamationTriangleIcon, change: 12.1, color: 'warning' },
    { label: 'Bed Occupancy', value: formatPercent((metrics?.patients?.bed_occupancy || 0) * 100, 0), icon: BuildingOffice2Icon, change: 3.2, color: 'accent', isPercent: true },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card group">
            <div className="flex items-start justify-between">
              <div>
                <p className="stat-label">{stat.label}</p>
                <p className={cn('stat-value mt-1', stat.color === 'primary' && 'text-primary-400', stat.color === 'danger' && 'text-rose-400', stat.color === 'warning' && 'text-amber-400', stat.color === 'accent' && 'text-cyan-400')}>
                  {stat.isPercent ? stat.value : formatNumber(stat.value as number)}
                </p>
              </div>
              <div className={cn('p-3 rounded-xl', stat.color === 'primary' && 'bg-primary-500/15 text-primary-400', stat.color === 'danger' && 'bg-rose-500/15 text-rose-400', stat.color === 'warning' && 'bg-amber-500/15 text-amber-400', stat.color === 'accent' && 'bg-cyan-500/15 text-cyan-400')}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-3 text-sm">
              {stat.change > 0 ? <ArrowTrendingUpIcon className="w-4 h-4 text-emerald-400" /> : <ArrowTrendingDownIcon className="w-4 h-4 text-rose-400" />}
              <span className={stat.change > 0 ? 'text-emerald-400' : 'text-rose-400'}>{Math.abs(stat.change)}%</span>
              <span className="text-slate-500">vs last week</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="chart-container lg:col-span-2">
          <h3 className="chart-title">Patient Flow</h3>
          <p className="chart-subtitle">14-day admissions vs discharges</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={patientFlowData}>
                <defs>
                  <linearGradient id="admGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/><stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/></linearGradient>
                  <linearGradient id="disGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.success} stopOpacity={0.3}/><stop offset="95%" stopColor={COLORS.success} stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.95)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '12px' }} />
                <Legend />
                <Area type="monotone" dataKey="admissions" stroke={COLORS.primary} fill="url(#admGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="discharges" stroke={COLORS.success} fill="url(#disGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="chart-container">
          <h3 className="chart-title">Risk Distribution</h3>
          <p className="chart-subtitle">Patient risk levels</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={riskDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                {riskDistribution.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie><Tooltip /><Legend /></PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="chart-container lg:col-span-2">
          <h3 className="chart-title">Department Overview</h3>
          <p className="chart-subtitle">Patient count by department</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis type="number" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} width={80} />
                <Tooltip /><Bar dataKey="patients" fill={COLORS.primary} radius={[0, 4, 4, 0]} /><Bar dataKey="critical" fill={COLORS.danger} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
          <h3 className="chart-title">Recent Alerts</h3>
          <p className="chart-subtitle">Latest active alerts</p>
          <div className="mt-4 space-y-3">
            {activeAlerts.slice(0, 4).map((alert) => (
              <div key={alert.id} className={cn('p-3 rounded-xl border-l-4', alert.severity === 'critical' && 'border-l-rose-500 bg-rose-500/5', alert.severity === 'high' && 'border-l-amber-500 bg-amber-500/5', alert.severity === 'medium' && 'border-l-blue-500 bg-blue-500/5', alert.severity === 'low' && 'border-l-slate-500 bg-slate-500/5')}>
                <p className={cn('font-medium text-sm', getAlertColor(alert.severity))}>{alert.title}</p>
                <p className="text-xs text-slate-500 mt-1">{alert.patient_name} • {formatRelativeTime(alert.created_at)}</p>
              </div>
            ))}
            {activeAlerts.length === 0 && <p className="text-center text-slate-500 py-8">No active alerts</p>}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
