import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const calculateAttendance = (attendanceData = []) => {
  if (attendanceData.length === 0) return 0;
  const attended = attendanceData.filter(a => a.present).length;
  return Math.round((attended / attendanceData.length) * 100);
};

export const getPriorityColor = (priority) => {
  const colors = {
    high: 'bg-accent-clay/20 text-accent-clay font-medium',
    medium: 'bg-accent-sage/20 text-accent-sage font-medium',
    low: 'bg-surface-white text-text-muted border border-border-light',
  };
  return colors[priority] || colors.low;
};

export const getStatusColor = (status) => {
  const colors = {
    completed: 'bg-emerald-50 text-emerald-700',
    pending: 'bg-surface-white text-text-muted border border-border-light',
    in_progress: 'bg-accent-sage/10 text-accent-sage',
    cancelled: 'bg-red-50 text-red-600',
  };
  return colors[status] || colors.pending;
};

export const getDayProgress = () => {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
  const progress = ((now - startOfDay) / (endOfDay - startOfDay)) * 100;
  return Math.min(progress, 100);
};