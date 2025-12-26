import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HomeIcon, UserGroupIcon, ChartBarIcon, BellAlertIcon, DocumentChartBarIcon, Cog6ToothIcon, ArrowRightOnRectangleIcon, HeartIcon, ChevronLeftIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../store';
import { selectUser, logout } from '../store/slices/authSlice';
import { selectSidebarOpen, selectSidebarCollapsed, setSidebarOpen, toggleSidebarCollapsed } from '../store/slices/uiSlice';
import { selectUnreadCount } from '../store/slices/alertsSlice';
import { cn, initials, capitalize } from '../utils';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: HomeIcon },
  { path: '/patients', label: 'Patients', icon: UserGroupIcon },
  { path: '/alerts', label: 'Alerts', icon: BellAlertIcon, badge: true },
  { path: '/analytics', label: 'Analytics', icon: ChartBarIcon },
  { path: '/reports', label: 'Reports', icon: DocumentChartBarIcon },
  { path: '/settings', label: 'Settings', icon: Cog6ToothIcon },
];

export default function Sidebar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectUser);
  const isOpen = useAppSelector(selectSidebarOpen);
  const isCollapsed = useAppSelector(selectSidebarCollapsed);
  const unreadCount = useAppSelector(selectUnreadCount);

  const handleLogout = () => { dispatch(logout()); navigate('/login'); };

  const SidebarContent = () => (
    <div className="h-full flex flex-col">
      <div className={cn('flex items-center gap-3 p-4 border-b border-slate-800/50', isCollapsed && 'justify-center')}>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
          <HeartIcon className="w-5 h-5 text-white" />
        </div>
        {!isCollapsed && <span className="font-bold text-lg text-white">MedSync Pro</span>}
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <NavLink key={item.path} to={item.path} onClick={() => dispatch(setSidebarOpen(false))} className={({ isActive }) => cn('sidebar-nav-item', isActive && 'active', isCollapsed && 'justify-center px-3')}>
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span>{item.label}</span>}
            {item.badge && unreadCount > 0 && <span className={cn('ml-auto bg-rose-500 text-white text-xs font-bold rounded-full', isCollapsed ? 'absolute top-0 right-0 w-4 h-4 flex items-center justify-center' : 'px-2 py-0.5')}>{unreadCount}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800/50">
        {user && (
          <div className={cn('flex items-center gap-3 p-3 rounded-xl bg-slate-800/30', isCollapsed && 'justify-center')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
              {initials(user.first_name, user.last_name)}
            </div>
            {!isCollapsed && <div className="flex-1 min-w-0"><p className="text-sm font-medium text-white truncate">{user.first_name} {user.last_name}</p><p className="text-xs text-slate-400">{capitalize(user.role)}</p></div>}
          </div>
        )}
        <button onClick={handleLogout} className={cn('sidebar-nav-item text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 mt-2 w-full', isCollapsed && 'justify-center px-3')}>
          <ArrowRightOnRectangleIcon className="w-5 h-5" />{!isCollapsed && 'Logout'}
        </button>
      </div>

      <button onClick={() => dispatch(toggleSidebarCollapsed())} className="hidden lg:flex items-center justify-center p-3 text-slate-400 hover:text-white border-t border-slate-800/50">
        <ChevronLeftIcon className={cn('w-5 h-5 transition-transform', isCollapsed && 'rotate-180')} />
      </button>
    </div>
  );

  return (
    <>
      <aside className={cn('hidden lg:block fixed left-0 top-0 h-screen bg-slate-900/80 backdrop-blur-xl border-r border-slate-800/50 z-40 transition-all duration-300', isCollapsed ? 'w-20' : 'w-64')}>
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => dispatch(setSidebarOpen(false))} className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', damping: 25 }} className="lg:hidden fixed left-0 top-0 h-screen w-72 bg-slate-900 border-r border-slate-800/50 z-50">
              <button onClick={() => dispatch(setSidebarOpen(false))} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white">
                <XMarkIcon className="w-5 h-5" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
