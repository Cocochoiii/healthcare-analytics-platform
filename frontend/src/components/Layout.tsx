import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAppSelector } from '../store';
import { selectSidebarCollapsed } from '../store/slices/uiSlice';
import { cn } from '../utils';

const pageMetadata: Record<string, { title: string; subtitle?: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Real-time healthcare analytics overview' },
  '/patients': { title: 'Patients', subtitle: 'Patient management and monitoring' },
  '/analytics': { title: 'Analytics', subtitle: 'Advanced insights and trends' },
  '/alerts': { title: 'Alerts', subtitle: 'Alert management and response' },
  '/reports': { title: 'Reports', subtitle: 'Generate and download reports' },
  '/settings': { title: 'Settings', subtitle: 'Customize your experience' },
};

export default function Layout() {
  const location = useLocation();
  const isCollapsed = useAppSelector(selectSidebarCollapsed);
  const basePath = '/' + location.pathname.split('/')[1];
  const meta = pageMetadata[basePath] || { title: 'MedSync Pro' };

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <div className={cn('transition-all duration-300', isCollapsed ? 'lg:ml-20' : 'lg:ml-64')}>
        <Header title={meta.title} subtitle={meta.subtitle} />
        <main className="p-4 lg:p-6">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
