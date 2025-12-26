/**
 * MedSync Pro - Utility Functions
 * Production-grade helpers for formatting, styling, and data manipulation
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, parseISO, isValid } from 'date-fns';
import type { RiskLevel, PatientStatus, AlertSeverity, VitalStatus } from '../types';

// ==================== Class Names ====================

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ==================== Date Formatting ====================

export function formatDate(date: string | Date, pattern = 'MMM d, yyyy'): string {
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return isValid(d) ? format(d, pattern) : 'Invalid date';
  } catch {
    return 'Invalid date';
  }
}

export function formatDateTime(date: string | Date): string {
  return formatDate(date, 'MMM d, yyyy h:mm a');
}

export function formatTime(date: string | Date): string {
  return formatDate(date, 'h:mm a');
}

export function formatRelativeTime(date: string | Date): string {
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return isValid(d) ? formatDistanceToNow(d, { addSuffix: true }) : '';
  } catch {
    return '';
  }
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours < 24) return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`;
}

// ==================== Number Formatting ====================

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatChange(value: number, includeSign = true): string {
  const sign = value > 0 ? '+' : '';
  return `${includeSign ? sign : ''}${value.toFixed(1)}%`;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

// ==================== Risk Level Utilities ====================

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 0.75) return 'critical';
  if (score >= 0.5) return 'high';
  if (score >= 0.25) return 'medium';
  return 'low';
}

export function getRiskColor(level: RiskLevel): string {
  const colors: Record<RiskLevel, string> = {
    low: 'text-emerald-400',
    medium: 'text-blue-400',
    high: 'text-amber-400',
    critical: 'text-rose-400',
  };
  return colors[level];
}

export function getRiskBgColor(level: RiskLevel): string {
  const colors: Record<RiskLevel, string> = {
    low: 'bg-emerald-500/15',
    medium: 'bg-blue-500/15',
    high: 'bg-amber-500/15',
    critical: 'bg-rose-500/15',
  };
  return colors[level];
}

export function getRiskBorderColor(level: RiskLevel): string {
  const colors: Record<RiskLevel, string> = {
    low: 'border-emerald-500/30',
    medium: 'border-blue-500/30',
    high: 'border-amber-500/30',
    critical: 'border-rose-500/30',
  };
  return colors[level];
}

// ==================== Patient Status Utilities ====================

export function getPatientStatusColor(status: PatientStatus): string {
  const colors: Record<PatientStatus, string> = {
    stable: 'text-emerald-400',
    monitoring: 'text-blue-400',
    warning: 'text-amber-400',
    critical: 'text-rose-400',
    discharged: 'text-slate-400',
  };
  return colors[status];
}

export function getPatientStatusBg(status: PatientStatus): string {
  const colors: Record<PatientStatus, string> = {
    stable: 'bg-emerald-500/15',
    monitoring: 'bg-blue-500/15',
    warning: 'bg-amber-500/15',
    critical: 'bg-rose-500/15',
    discharged: 'bg-slate-500/15',
  };
  return colors[status];
}

export function getStatusDotColor(status: PatientStatus): string {
  const colors: Record<PatientStatus, string> = {
    stable: 'bg-emerald-400',
    monitoring: 'bg-blue-400',
    warning: 'bg-amber-400',
    critical: 'bg-rose-400 animate-pulse',
    discharged: 'bg-slate-400',
  };
  return colors[status];
}

// ==================== Alert Utilities ====================

export function getAlertColor(severity: AlertSeverity): string {
  const colors: Record<AlertSeverity, string> = {
    critical: 'text-rose-400',
    high: 'text-amber-400',
    medium: 'text-blue-400',
    low: 'text-slate-400',
  };
  return colors[severity];
}

export function getAlertBgColor(severity: AlertSeverity): string {
  const colors: Record<AlertSeverity, string> = {
    critical: 'bg-rose-500/15',
    high: 'bg-amber-500/15',
    medium: 'bg-blue-500/15',
    low: 'bg-slate-500/15',
  };
  return colors[severity];
}

export function getAlertBorderColor(severity: AlertSeverity): string {
  const colors: Record<AlertSeverity, string> = {
    critical: 'border-l-rose-500',
    high: 'border-l-amber-500',
    medium: 'border-l-blue-500',
    low: 'border-l-slate-500',
  };
  return colors[severity];
}

// ==================== Vital Sign Utilities ====================

export function getVitalColor(status: VitalStatus): string {
  const colors: Record<VitalStatus, string> = {
    normal: 'text-emerald-400',
    low: 'text-blue-400',
    high: 'text-amber-400',
    critical: 'text-rose-400',
  };
  return colors[status];
}

export function getVitalBgColor(status: VitalStatus): string {
  const colors: Record<VitalStatus, string> = {
    normal: 'bg-emerald-500/15',
    low: 'bg-blue-500/15',
    high: 'bg-amber-500/15',
    critical: 'bg-rose-500/15',
  };
  return colors[status];
}

// ==================== String Utilities ====================

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function titleCase(str: string): string {
  return str.split(' ').map(capitalize).join(' ');
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length).trim() + '...';
}

export function initials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function formatPatientName(firstName: string, lastName: string): string {
  return `${lastName}, ${firstName}`;
}

export function slugify(str: string): string {
  return str.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
}

// ==================== Array Utilities ====================

export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((groups, item) => {
    const value = String(item[key]);
    groups[value] = groups[value] || [];
    groups[value].push(item);
    return groups;
  }, {} as Record<string, T[]>);
}

export function sortBy<T>(array: T[], key: keyof T, order: 'asc' | 'desc' = 'asc'): T[] {
  return [...array].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];
    const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    return order === 'asc' ? comparison : -comparison;
  });
}

export function unique<T>(array: T[], key?: keyof T): T[] {
  if (!key) return [...new Set(array)];
  const seen = new Set();
  return array.filter(item => {
    const value = item[key];
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

// ==================== Async Utilities ====================

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), wait);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ==================== Storage Utilities ====================

export const storage = {
  get<T>(key: string, defaultValue: T | null = null): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },
  
  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  },
  
  remove(key: string): void {
    localStorage.removeItem(key);
  },
  
  clear(): void {
    localStorage.clear();
  },
};

// ==================== Validation Utilities ====================

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidMRN(mrn: string): boolean {
  return /^MRN-\d{6}$/.test(mrn);
}

// ==================== Chart Utilities ====================

export const CHART_COLORS = {
  primary: '#3b82f6',
  accent: '#06b6d4',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#f43f5e',
  muted: '#64748b',
};

export function generateGradientId(color: string): string {
  return `gradient-${color.replace('#', '')}`;
}

export function getChartGradient(id: string, color: string, opacity = 0.3) {
  return {
    id,
    x1: '0',
    y1: '0',
    x2: '0',
    y2: '1',
    stops: [
      { offset: '5%', stopColor: color, stopOpacity: opacity },
      { offset: '95%', stopColor: color, stopOpacity: 0 },
    ],
  };
}
