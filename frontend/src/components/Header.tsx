import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlassIcon, BellIcon, Bars3Icon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../store';
import { setSidebarOpen } from '../store/slices/uiSlice';
import { selectUnreadCount, selectActiveAlerts } from '../store/slices/alertsSlice';
import { selectLastUpdated, fetchDashboardMetrics } from '../store/slices/analyticsSlice';
import { cn, formatRelativeTime, getAlertColor } from '../utils';

interface HeaderProps { title: string; subtitle?: string; }

export default function Header({ title, subtitle }: HeaderProps) {
  const dispatch = useAppDispatch();
  const unreadCount = useAppSelector(selectUnreadCount);
  const activeAlerts = useAppSelector(selectActiveAlerts);
  const lastUpdated = useAppSelector(selectLastUpdated);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await dispatch(fetchDashboardMetrics());
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        <div className="flex items-center gap-4">
          <button onClick={() => dispatch(setSidebarOpen(true))} className="lg:hidden btn-icon"><Bars3Icon className="w-6 h-6" /></button>
          <div><h1 className="text-lg font-semibold text-white">{title}</h1>{subtitle && <p className="text-sm text-slate-400 hidden sm:block">{subtitle}</p>}</div>
        </div>

        <div className="flex items-center gap-2">
          {lastUpdated && <span className="text-xs text-slate-500 hidden md:block">Updated {formatRelativeTime(lastUpdated)}</span>}
          <button onClick={handleRefresh} className={cn('btn-icon', isRefreshing && 'animate-spin')}><ArrowPathIcon className="w-5 h-5" /></button>
          
          <div className="relative">
            <button onClick={() => setShowNotifications(!showNotifications)} className="btn-icon relative">
              <BellIcon className="w-5 h-5" />
              {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-xs font-bold rounded-full flex items-center justify-center">{unreadCount > 9 ? '9+' : unreadCount}</span>}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                  <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.95 }} className="absolute right-0 top-full mt-2 w-80 glass-card shadow-xl z-50 overflow-hidden">
                    <div className="p-4 border-b border-slate-700/50"><h3 className="font-semibold text-white">Notifications</h3></div>
                    <div className="max-h-80 overflow-y-auto">
                      {activeAlerts.slice(0, 5).map((alert) => (
                        <div key={alert.id} className="p-4 border-b border-slate-800/50 hover:bg-white/5 transition-colors">
                          <p className={cn('font-medium text-sm', getAlertColor(alert.severity))}>{alert.title}</p>
                          <p className="text-xs text-slate-500 mt-1">{alert.patient_name} • {formatRelativeTime(alert.created_at)}</p>
                        </div>
                      ))}
                      {activeAlerts.length === 0 && <p className="p-8 text-center text-slate-500">No notifications</p>}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
