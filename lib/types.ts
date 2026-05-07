// Holy Infant Choir System - Type Definitions

// ==================== USER & AUTH ====================
export type UserRole = 'super_admin' | 'coordinator' | 'assistant_admin' | 'member';

export interface User {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  voice_part?: string;
  phone?: string;
  address?: string;
  profile_image?: string;
  qr_code: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Session {
  id: string;
  user_id: string;
  token: string;
  expires_at: string;
  created_at: string;
}

// ==================== EVENTS ====================
export type EventType = 'rehearsal' | 'mass' | 'special_event' | 'meeting';
export type RecurrencePattern = 'none' | 'daily' | 'weekly' | 'biweekly' | 'monthly';

export interface Event {
  id: string;
  title: string;
  description?: string;
  event_type: EventType;
  date: string;
  start_time: string;
  end_time: string;
  location: string;
  latitude?: number;
  longitude?: number;
  geo_radius?: number; // in meters
  recurrence_pattern: RecurrencePattern;
  recurrence_end_date?: string;
  grace_period_minutes: number;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// ==================== EVENT ASSIGNMENTS ====================
export interface EventAssignment {
  id: string;
  event_id: string;
  member_id: string;
  assigned_by: string;
  created_at: string;
}

// ==================== ATTENDANCE ====================
export type AttendanceStatus = 'present' | 'late' | 'absent' | 'excused';

export interface Attendance {
  id: string;
  event_id: string;
  member_id: string;
  status: AttendanceStatus;
  check_in_time?: string;
  check_in_method: 'qr_scan' | 'manual' | 'kiosk' | 'selfie';
  selfie_url?: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  marked_by?: string;
  created_at: string;
  updated_at: string;
}

export interface AttendanceRecord extends Attendance {
  event?: Event;
  member?: User;
}

// ==================== SONGS ====================
export interface Song {
  id: string;
  title: string;
  composer?: string;
  arranger?: string;
  lyrics?: string;
  sheet_music_url?: string;
  audio_file_url?: string;
  difficulty_level?: 'beginner' | 'intermediate' | 'advanced';
  duration_minutes?: number;
  voice_parts: string[];
  tags: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SongAssignment {
  id: string;
  song_id: string;
  event_id?: string;
  assigned_to?: string; // member_id or 'all'
  voice_part?: string;
  deadline?: string;
  notes?: string;
  created_by: string;
  created_at: string;
}

export interface SongProgress {
  id: string;
  song_id: string;
  member_id: string;
  progress_percentage: number;
  practice_confirmed: boolean;
  practice_confirmed_at?: string;
  notes?: string;
  updated_at: string;
}

// ==================== FINANCIAL ====================
export type PenaltyType = 'absence' | 'late' | 'misconduct' | 'custom';
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'waived';
export type PaymentMethod = 'cash' | 'bank_transfer' | 'gcash' | 'other';

export interface PenaltyConfig {
  id: string;
  penalty_type: PenaltyType;
  amount: number;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Penalty {
  id: string;
  member_id: string;
  event_id?: string;
  penalty_type: PenaltyType;
  amount: number;
  reason: string;
  status: PaymentStatus;
  due_date?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  member_id: string;
  penalty_id?: string;
  amount: number;
  payment_method: PaymentMethod;
  reference_number?: string;
  receipt_number: string;
  notes?: string;
  received_by: string;
  payment_date: string;
  created_at: string;
}

// ==================== ANNOUNCEMENTS ====================
export type AnnouncementPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  is_pinned: boolean;
  target_roles: UserRole[];
  target_voice_parts?: string[];
  attachment_url?: string;
  expires_at?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface AnnouncementRead {
  id: string;
  announcement_id: string;
  user_id: string;
  read_at: string;
}

// ==================== EXCUSES/APPEALS ====================
export type ExcuseStatus = 'pending' | 'approved' | 'rejected';
export type ExcuseType = 'sick' | 'family_emergency' | 'work' | 'school' | 'travel' | 'other';

export interface Excuse {
  id: string;
  member_id: string;
  event_id: string;
  excuse_type: ExcuseType;
  reason: string;
  supporting_document_url?: string;
  status: ExcuseStatus;
  reviewed_by?: string;
  reviewed_at?: string;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

// ==================== NOTIFICATIONS ====================
export type NotificationType = 
  | 'event_reminder'
  | 'attendance_marked'
  | 'penalty_issued'
  | 'payment_received'
  | 'song_assigned'
  | 'announcement'
  | 'system';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  is_read: boolean;
  created_at: string;
}

// ==================== AUDIT LOG ====================
export type AuditAction = 
  | 'create'
  | 'update'
  | 'delete'
  | 'login'
  | 'logout'
  | 'attendance_marked'
  | 'payment_recorded'
  | 'penalty_issued'
  | 'export_data';

export interface AuditLog {
  id: string;
  user_id: string;
  action: AuditAction;
  entity_type: string;
  entity_id?: string;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

// ==================== RESOURCES ====================
export interface Resource {
  id: string;
  title: string;
  description?: string;
  file_url: string;
  file_type: string;
  file_size: number;
  category: string;
  target_roles: UserRole[];
  uploaded_by: string;
  created_at: string;
}

// ==================== SETTINGS ====================
export interface SystemSettings {
  id: string;
  key: string;
  value: string;
  description?: string;
  updated_by?: string;
  updated_at: string;
}

// ==================== DASHBOARD STATS ====================
export interface DashboardStats {
  totalMembers: number;
  activeMembers: number;
  upcomingEvents: number;
  todayAttendance: {
    present: number;
    late: number;
    absent: number;
    total: number;
  };
  pendingPenalties: number;
  totalPenaltyAmount: number;
  recentActivity: AuditLog[];
}

export interface MemberDashboardStats {
  attendanceRate: number;
  totalEvents: number;
  eventsAttended: number;
  pendingPenalties: number;
  totalPenaltyAmount: number;
  upcomingEvents: Event[];
  assignedSongs: SongAssignment[];
  recentAnnouncements: Announcement[];
}

// ==================== REPORT TYPES ====================
export interface AttendanceReport {
  period: { start: string; end: string };
  totalEvents: number;
  memberStats: {
    member_id: string;
    name: string;
    voice_part: string;
    present: number;
    late: number;
    absent: number;
    excused: number;
    attendanceRate: number;
  }[];
  eventStats: {
    event_id: string;
    title: string;
    date: string;
    present: number;
    late: number;
    absent: number;
    total: number;
  }[];
}

export interface FinancialReport {
  period: { start: string; end: string };
  totalPenalties: number;
  totalCollected: number;
  totalPending: number;
  byMember: {
    member_id: string;
    name: string;
    penalties: number;
    paid: number;
    pending: number;
  }[];
  byType: {
    type: PenaltyType;
    count: number;
    amount: number;
  }[];
}

// ==================== API RESPONSE TYPES ====================
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ==================== FORM TYPES ====================
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirm_password: string;
  first_name: string;
  last_name: string;
  voice_part?: string;
  phone?: string;
}

export interface EventForm {
  title: string;
  description?: string;
  event_type: EventType;
  date: string;
  start_time: string;
  end_time: string;
  location: string;
  latitude?: number;
  longitude?: number;
  geo_radius?: number;
  recurrence_pattern: RecurrencePattern;
  recurrence_end_date?: string;
  grace_period_minutes: number;
}

export interface MemberForm {
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  voice_part?: string;
  phone?: string;
  address?: string;
}
