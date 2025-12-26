import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchDashboardMetrics, selectDashboardMetrics, selectAnalyticsLoading } from '../store/slices/analyticsSlice';
import { cn, formatNumber, formatPercent } from '../utils';

const COLORS = { primary: '#3b82f6', accent: '#06b6d4', success: '#10b981', warning: '#f59e0b', danger: '#f43f5e' };
const SEVERITY_COLORS = ['#f43f5e', '#f59e0b', '#3b82f6', '#64748b'];

export default function AnalyticsPage() {
  const dispatch = useAppDispatch();
  const metrics = useAppSelector(selectDashboardMetrics);
  const isLoading = useAppSelector(selectAnalyticsLoading);

  useEffect(() => { dispatch(fetchDashboardMetrics()); }, [dispatch]);

  const flowData = useMemo(() => {
    if (!metrics?.trends) return [];
    return metrics.trends.admissions.map((item, i) => ({
      date: item.date.slice(5),
      admissions: item.value,
      discharges: metrics.trends.discharges[i]?.value || 0,
      risk: Math.round((metrics.trends.risk_scores[i]?.value || 0.4) * 100),
    }));
  }, [metrics]);

  const radarData = useMemo(() => {
    if (!metrics?.departments) return [];
    return metrics.departments.slice(0, 5).map(d => ({
      subject: d.name.slice(0, 8),
      patients: d.patient_count,
      occupancy: Math.round(d.occupancy_rate * 100),
      risk: Math.round(d.avg_risk_score * 100),
    }));
  }, [metrics]);

  const alertPieData = useMemo(() => {
    if (!metrics?.alerts?.by_severity) return [];
    const sev = metrics.alerts.by_severity;
    return [
      { name: 'Critical', value: sev.critical, color: SEVERITY_COLORS[0] },
      { name: 'High', value: sev.high, color: SEVERITY_COLORS[1] },
      { name: 'Medium', value: sev.medium, color: SEVERITY_COLORS[2] },
      { name: 'Low', value: sev.low, color: SEVERITY_COLORS[3] },
    ];
  }, [metrics]);

  if (isLoading && !metrics) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loading-spinner" /></div>;

  const stats = [
    { label: 'Admissions (30d)', value: flowData.reduce((a, b) => a + b.admissions, 0), color: 'primary' },
    { label: 'Discharges (30d)', value: flowData.reduce((a, b) => a + b.discharges, 0), color: 'success' },
    { label: 'Avg Risk Score', value: formatPercent((metrics?.patients?.avg_risk_score || 0) * 100, 0), color: 'warning' },
    { label: 'Readmission Risk', value: formatPercent((metrics?.predictions?.readmission_risk || 0) * 100, 1), color: 'danger' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card">
            <p className="stat-label">{stat.label}</p>
            <p className={cn('stat-value mt-1', stat.color === 'primary' && 'text-primary-400', stat.color === 'success' && 'text-emerald-400', stat.color === 'warning' && 'text-amber-400', stat.color === 'danger' && 'text-rose-400')}>
              {typeof stat.value === 'number' ? formatNumber(stat.value) : stat.value}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="chart-container">
          <h3 className="chart-title">Patient Flow Trend</h3>
          <p className="chart-subtitle">30-day admissions, discharges & risk</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={flowData}>
                <defs>
                  <linearGradient id="admGrad2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/><stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.95)', borderRadius: '12px' }} />
                <Legend />
                <Area type="monotone" dataKey="admissions" stroke={COLORS.primary} fill="url(#admGrad2)" />
                <Area type="monotone" dataKey="discharges" stroke={COLORS.success} fill="transparent" />
                <Line type="monotone" dataKey="risk" stroke={COLORS.danger} strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="chart-container">
          <h3 className="chart-title">Department Performance</h3>
          <p className="chart-subtitle">Multi-metric comparison</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(148,163,184,0.2)" />
                <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={12} />
                <PolarRadiusAxis stroke="#64748b" fontSize={10} />
                <Radar name="Patients" dataKey="patients" stroke={COLORS.primary} fill={COLORS.primary} fillOpacity={0.3} />
                <Radar name="Occupancy" dataKey="occupancy" stroke={COLORS.accent} fill={COLORS.accent} fillOpacity={0.3} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="chart-container">
          <h3 className="chart-title">Alert Distribution</h3>
          <p className="chart-subtitle">By severity level</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={alertPieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                {alertPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie><Tooltip /><Legend /></PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="chart-container">
          <h3 className="chart-title">Risk Score Trend</h3>
          <p className="chart-subtitle">Average patient risk over time</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={flowData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.95)', borderRadius: '12px' }} />
                <Line type="monotone" dataKey="risk" stroke={COLORS.warning} strokeWidth={3} dot={{ fill: COLORS.warning, r: 4 }} name="Avg Risk %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="table-container">
        <div className="p-6"><h3 className="chart-title">Department Breakdown</h3></div>
        <table className="data-table">
          <thead><tr><th>Department</th><th>Patients</th><th>Capacity</th><th>Occupancy</th><th>Critical</th><th>Avg Risk</th></tr></thead>
          <tbody>
            {metrics?.departments?.map((dept) => (
              <tr key={dept.id}>
                <td className="font-medium text-white">{dept.name}</td>
                <td>{dept.patient_count}</td>
                <td>{dept.bed_capacity}</td>
                <td><div className="flex items-center gap-2"><div className="w-20 h-2 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-primary-500 rounded-full" style={{ width: `${dept.occupancy_rate * 100}%` }} /></div><span className="text-xs">{formatPercent(dept.occupancy_rate * 100, 0)}</span></div></td>
                <td className="text-rose-400">{dept.critical_count}</td>
                <td>{formatPercent(dept.avg_risk_score * 100, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
