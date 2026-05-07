// Holy Infant Choir System - Date Utilities

import { format, formatDistanceToNow, parseISO, isToday, isTomorrow, isYesterday, addDays, addWeeks, addMonths, startOfWeek, endOfWeek, startOfMonth, endOfMonth, differenceInMinutes } from 'date-fns';

// Format date for display
export const formatDate = (date: string | Date, formatStr: string = 'MMM d, yyyy'): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, formatStr);
};

// Format time for display
export const formatTime = (time: string): string => {
  const [hours, minutes] = time.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

// Format date and time together
export const formatDateTime = (date: string | Date, time?: string): string => {
  const formattedDate = formatDate(date);
  if (time) {
    return `${formattedDate} at ${formatTime(time)}`;
  }
  return formattedDate;
};

// Get relative time (e.g., "2 hours ago")
export const getRelativeTime = (date: string | Date): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
};

// Get friendly date label (Today, Tomorrow, Yesterday, or formatted date)
export const getFriendlyDate = (date: string | Date): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  if (isYesterday(d)) return 'Yesterday';
  
  return formatDate(d, 'EEEE, MMM d');
};

// Check if time is within grace period
export const isWithinGracePeriod = (
  scheduledTime: string,
  actualTime: string | Date,
  gracePeriodMinutes: number
): boolean => {
  const scheduled = parseTimeToDate(scheduledTime);
  const actual = typeof actualTime === 'string' ? parseISO(actualTime) : actualTime;
  const diff = differenceInMinutes(actual, scheduled);
  return diff <= gracePeriodMinutes;
};

// Parse time string (HH:mm) to Date object (using today's date)
export const parseTimeToDate = (time: string): Date => {
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
};

// Get time difference in minutes
export const getMinutesDifference = (startTime: string, endTime: string | Date): number => {
  const start = parseTimeToDate(startTime);
  const end = typeof endTime === 'string' ? parseTimeToDate(endTime) : endTime;
  return differenceInMinutes(end, start);
};

// Generate recurring dates
export const generateRecurringDates = (
  startDate: string,
  pattern: 'daily' | 'weekly' | 'biweekly' | 'monthly',
  endDate?: string,
  maxOccurrences: number = 52
): Date[] => {
  const dates: Date[] = [];
  let currentDate = parseISO(startDate);
  const end = endDate ? parseISO(endDate) : addMonths(currentDate, 12);
  
  while (currentDate <= end && dates.length < maxOccurrences) {
    dates.push(currentDate);
    
    switch (pattern) {
      case 'daily':
        currentDate = addDays(currentDate, 1);
        break;
      case 'weekly':
        currentDate = addWeeks(currentDate, 1);
        break;
      case 'biweekly':
        currentDate = addWeeks(currentDate, 2);
        break;
      case 'monthly':
        currentDate = addMonths(currentDate, 1);
        break;
    }
  }
  
  return dates;
};

// Get week range
export const getWeekRange = (date: Date = new Date()): { start: Date; end: Date } => {
  return {
    start: startOfWeek(date, { weekStartsOn: 0 }), // Sunday
    end: endOfWeek(date, { weekStartsOn: 0 }),
  };
};

// Get month range
export const getMonthRange = (date: Date = new Date()): { start: Date; end: Date } => {
  return {
    start: startOfMonth(date),
    end: endOfMonth(date),
  };
};

// Format duration
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) {
    return `${hours} hr`;
  }
  return `${hours} hr ${mins} min`;
};

// Get day of week name
export const getDayName = (date: string | Date): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'EEEE');
};

// Check if date is in the past
export const isPastDate = (date: string | Date): boolean => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today;
};

// Check if date is in the future
export const isFutureDate = (date: string | Date): boolean => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return d > today;
};
