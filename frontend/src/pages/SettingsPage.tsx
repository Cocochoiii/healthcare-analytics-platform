import { useState } from 'react';
import { motion } from 'framer-motion';
import { BellIcon, ShieldCheckIcon, UserIcon, Cog6ToothIcon, PaintBrushIcon } from '@heroicons/react/24/outline';
import { useAppSelector } from '../store';
import { selectUser } from '../store/slices/authSlice';
import { cn, capitalize } from '../utils';

const tabs = [
  { id: 'profile', label: 'Profile', icon: UserIcon },
  { id: 'notifications', label: 'Notifications', icon: BellIcon },
  { id: 'appearance', label: 'Appearance', icon: PaintBrushIcon },
  { id: 'security', label: 'Security', icon: ShieldCheckIcon },
  { id: 'system', label: 'System', icon: Cog6ToothIcon },
];

const Toggle = ({ enabled, onChange }: { enabled: boolean; onChange: () => void }) => (
  <button onClick={onChange} className={cn('relative w-12 h-6 rounded-full transition-colors', enabled ? 'bg-primary-500' : 'bg-slate-700')}>
    <span className={cn('absolute top-1 w-4 h-4 bg-white rounded-full transition-transform', enabled ? 'left-7' : 'left-1')} />
  </button>
);

export default function SettingsPage() {
  const user = useAppSelector(selectUser);
  const [activeTab, setActiveTab] = useState('profile');
  const [settings, setSettings] = useState({
    name: user?.first_name || '', email: user?.email || '', department: user?.department || '',
    criticalAlerts: true, highAlerts: true, mediumAlerts: false, lowAlerts: false,
    emailNotifs: true, smsNotifs: false, soundNotifs: true,
    theme: 'dark' as 'dark' | 'light' | 'system',
    autoRefresh: true, refreshInterval: 30,
  });

  const updateSetting = <K extends keyof typeof settings>(key: K, value: typeof settings[K]) => 
    setSettings(s => ({ ...s, [key]: value }));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="glass-card">
        <div className="flex border-b border-slate-700/50 overflow-x-auto">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={cn('flex items-center gap-2 px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors', activeTab === tab.id ? 'text-primary-400 border-b-2 border-primary-400' : 'text-slate-400 hover:text-white')}>
              <tab.icon className="w-5 h-5" />{tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-2xl">
                  {user?.first_name?.[0]}{user?.last_name?.[0]}
                </div>
                <div><p className="text-lg font-semibold text-white">{user?.first_name} {user?.last_name}</p><p className="text-slate-400">{capitalize(user?.role || '')}</p></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div><label className="label">Full Name</label><input value={settings.name} onChange={(e) => updateSetting('name', e.target.value)} className="input" /></div>
                <div><label className="label">Email</label><input value={settings.email} onChange={(e) => updateSetting('email', e.target.value)} className="input" /></div>
                <div><label className="label">Department</label><input value={settings.department} onChange={(e) => updateSetting('department', e.target.value)} className="input" /></div>
              </div>
              <button className="btn-primary">Save Changes</button>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div><h4 className="font-medium text-white mb-4">Alert Levels</h4>
                <div className="space-y-4">
                  {[['criticalAlerts', 'Critical Alerts'], ['highAlerts', 'High Priority'], ['mediumAlerts', 'Medium Priority'], ['lowAlerts', 'Low Priority']].map(([key, label]) => (
                    <div key={key} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30">
                      <span className="text-slate-300">{label}</span>
                      <Toggle enabled={settings[key as keyof typeof settings] as boolean} onChange={() => updateSetting(key as keyof typeof settings, !settings[key as keyof typeof settings] as never)} />
                    </div>
                  ))}
                </div>
              </div>
              <div><h4 className="font-medium text-white mb-4">Delivery Methods</h4>
                <div className="space-y-4">
                  {[['emailNotifs', 'Email Notifications'], ['smsNotifs', 'SMS Notifications'], ['soundNotifs', 'Sound Alerts']].map(([key, label]) => (
                    <div key={key} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30">
                      <span className="text-slate-300">{label}</span>
                      <Toggle enabled={settings[key as keyof typeof settings] as boolean} onChange={() => updateSetting(key as keyof typeof settings, !settings[key as keyof typeof settings] as never)} />
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'appearance' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <h4 className="font-medium text-white mb-4">Theme</h4>
              <div className="grid grid-cols-3 gap-4">
                {(['dark', 'light', 'system'] as const).map((theme) => (
                  <button key={theme} onClick={() => updateSetting('theme', theme)} className={cn('p-4 rounded-xl border-2 transition-colors', settings.theme === theme ? 'border-primary-500 bg-primary-500/10' : 'border-slate-700 bg-slate-800/50 hover:border-slate-600')}>
                    <p className="font-medium text-white">{capitalize(theme)}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div><h4 className="font-medium text-white mb-4">Change Password</h4>
                <div className="space-y-4 max-w-md">
                  <div><label className="label">Current Password</label><input type="password" className="input" /></div>
                  <div><label className="label">New Password</label><input type="password" className="input" /></div>
                  <div><label className="label">Confirm Password</label><input type="password" className="input" /></div>
                  <button className="btn-primary">Update Password</button>
                </div>
              </div>
              <div><h4 className="font-medium text-white mb-4">Two-Factor Authentication</h4>
                <button className="btn-secondary">Enable 2FA</button>
              </div>
            </motion.div>
          )}

          {activeTab === 'system' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30">
                <div><p className="text-white font-medium">Auto-refresh Dashboard</p><p className="text-sm text-slate-400">Automatically update data</p></div>
                <Toggle enabled={settings.autoRefresh} onChange={() => updateSetting('autoRefresh', !settings.autoRefresh)} />
              </div>
              <div><label className="label">Refresh Interval</label>
                <select value={settings.refreshInterval} onChange={(e) => updateSetting('refreshInterval', Number(e.target.value))} className="select w-48">
                  <option value={15}>15 seconds</option><option value={30}>30 seconds</option><option value={60}>1 minute</option><option value={300}>5 minutes</option>
                </select>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
