// Holy Infant Choir System - In-Memory Database Store
// This simulates a database for development. Replace with real DB integration later.

import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import type {
  User,
  Session,
  Event,
  EventAssignment,
  Attendance,
  Song,
  SongAssignment,
  SongProgress,
  PenaltyConfig,
  Penalty,
  Payment,
  Announcement,
  Notification,
  AuditLog,
  Resource,
  SystemSettings,
  Excuse,
} from './types';

// ==================== DATABASE STORE ====================
interface Database {
  users: User[];
  sessions: Session[];
  events: Event[];
  eventAssignments: EventAssignment[];
  attendance: Attendance[];
  songs: Song[];
  songAssignments: SongAssignment[];
  songProgress: SongProgress[];
  penaltyConfigs: PenaltyConfig[];
  penalties: Penalty[];
  payments: Payment[];
  announcements: Announcement[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  resources: Resource[];
  settings: SystemSettings[];
  excuses: Excuse[];
}

// Initialize with seed data
const initializeDatabase = (): Database => {
  const now = new Date().toISOString();
  const adminId = uuidv4();
  const coordinatorId = uuidv4();
  const member1Id = uuidv4();
  const member2Id = uuidv4();
  const member3Id = uuidv4();

  // Hash passwords
  const passwordHash = bcrypt.hashSync('password123', 10);

  const users: User[] = [
    {
      id: adminId,
      email: 'admin@holyinfant.com',
      password_hash: passwordHash,
      first_name: 'System',
      last_name: 'Administrator',
      role: 'super_admin',
      phone: '+63 912 345 6789',
      qr_code: `HIC-${adminId.slice(0, 8).toUpperCase()}`,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: coordinatorId,
      email: 'coordinator@holyinfant.com',
      password_hash: passwordHash,
      first_name: 'Maria',
      last_name: 'Santos',
      role: 'coordinator',
      voice_part: 'Soprano',
      phone: '+63 917 123 4567',
      qr_code: `HIC-${coordinatorId.slice(0, 8).toUpperCase()}`,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: member1Id,
      email: 'juan@example.com',
      password_hash: passwordHash,
      first_name: 'Juan',
      last_name: 'Dela Cruz',
      role: 'member',
      voice_part: 'Tenor',
      phone: '+63 918 234 5678',
      qr_code: `HIC-${member1Id.slice(0, 8).toUpperCase()}`,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: member2Id,
      email: 'anna@example.com',
      password_hash: passwordHash,
      first_name: 'Anna',
      last_name: 'Reyes',
      role: 'member',
      voice_part: 'Alto',
      phone: '+63 919 345 6789',
      qr_code: `HIC-${member2Id.slice(0, 8).toUpperCase()}`,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: member3Id,
      email: 'pedro@example.com',
      password_hash: passwordHash,
      first_name: 'Pedro',
      last_name: 'Garcia',
      role: 'member',
      voice_part: 'Bass',
      phone: '+63 920 456 7890',
      qr_code: `HIC-${member3Id.slice(0, 8).toUpperCase()}`,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  ];

  // Create sample events
  const event1Id = uuidv4();
  const event2Id = uuidv4();
  const event3Id = uuidv4();

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const events: Event[] = [
    {
      id: event1Id,
      title: 'Sunday Mass Rehearsal',
      description: 'Weekly rehearsal for Sunday mass songs',
      event_type: 'rehearsal',
      date: today.toISOString().split('T')[0],
      start_time: '18:00',
      end_time: '20:00',
      location: 'Holy Infant Church - Choir Loft',
      latitude: 14.5995,
      longitude: 120.9842,
      geo_radius: 100,
      recurrence_pattern: 'weekly',
      grace_period_minutes: 15,
      is_active: true,
      created_by: adminId,
      created_at: now,
      updated_at: now,
    },
    {
      id: event2Id,
      title: 'Sunday Mass',
      description: 'Regular Sunday mass service',
      event_type: 'mass',
      date: tomorrow.toISOString().split('T')[0],
      start_time: '09:00',
      end_time: '10:30',
      location: 'Holy Infant Church - Main Sanctuary',
      latitude: 14.5995,
      longitude: 120.9842,
      geo_radius: 100,
      recurrence_pattern: 'weekly',
      grace_period_minutes: 10,
      is_active: true,
      created_by: adminId,
      created_at: now,
      updated_at: now,
    },
    {
      id: event3Id,
      title: 'Christmas Concert Preparation',
      description: 'Special rehearsal for upcoming Christmas concert',
      event_type: 'special_event',
      date: nextWeek.toISOString().split('T')[0],
      start_time: '14:00',
      end_time: '17:00',
      location: 'Holy Infant Church - Parish Hall',
      recurrence_pattern: 'none',
      grace_period_minutes: 15,
      is_active: true,
      created_by: coordinatorId,
      created_at: now,
      updated_at: now,
    },
  ];

  // Sample attendance records
  const attendance: Attendance[] = [
    {
      id: uuidv4(),
      event_id: event1Id,
      member_id: member1Id,
      status: 'present',
      check_in_time: `${today.toISOString().split('T')[0]}T17:55:00.000Z`,
      check_in_method: 'qr_scan',
      created_at: now,
      updated_at: now,
    },
    {
      id: uuidv4(),
      event_id: event1Id,
      member_id: member2Id,
      status: 'late',
      check_in_time: `${today.toISOString().split('T')[0]}T18:20:00.000Z`,
      check_in_method: 'qr_scan',
      notes: 'Arrived 20 minutes late due to traffic',
      created_at: now,
      updated_at: now,
    },
    {
      id: uuidv4(),
      event_id: event1Id,
      member_id: member3Id,
      status: 'absent',
      check_in_method: 'manual',
      marked_by: coordinatorId,
      notes: 'No show, no prior notice',
      created_at: now,
      updated_at: now,
    },
  ];

  // Sample songs
  const song1Id = uuidv4();
  const song2Id = uuidv4();

  const songs: Song[] = [
    {
      id: song1Id,
      title: 'Alleluia',
      composer: 'Traditional',
      difficulty_level: 'beginner',
      duration_minutes: 3,
      voice_parts: ['Soprano', 'Alto', 'Tenor', 'Bass'],
      tags: ['mass', 'traditional', 'latin'],
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: song2Id,
      title: 'Ave Maria',
      composer: 'Franz Schubert',
      difficulty_level: 'intermediate',
      duration_minutes: 5,
      voice_parts: ['Soprano', 'Alto'],
      tags: ['marian', 'classical', 'latin'],
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  ];

  // Penalty configurations
  const penaltyConfigs: PenaltyConfig[] = [
    {
      id: uuidv4(),
      penalty_type: 'absence',
      amount: 50,
      description: 'Unexcused absence from rehearsal or event',
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: uuidv4(),
      penalty_type: 'late',
      amount: 25,
      description: 'Arriving after grace period',
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  ];

  // Sample penalty
  const penalties: Penalty[] = [
    {
      id: uuidv4(),
      member_id: member3Id,
      event_id: event1Id,
      penalty_type: 'absence',
      amount: 50,
      reason: 'Unexcused absence from Sunday Mass Rehearsal',
      status: 'pending',
      due_date: nextWeek.toISOString().split('T')[0],
      created_by: coordinatorId,
      created_at: now,
      updated_at: now,
    },
  ];

  // Sample announcements
  const announcements: Announcement[] = [
    {
      id: uuidv4(),
      title: 'Christmas Concert Schedule',
      content: 'Dear choir members, please note that our annual Christmas concert will be held on December 24th at 7:00 PM. All members are required to attend the final rehearsal on December 23rd. Please confirm your attendance.',
      priority: 'high',
      is_pinned: true,
      target_roles: ['member', 'coordinator', 'assistant_admin'],
      created_by: adminId,
      created_at: now,
      updated_at: now,
    },
    {
      id: uuidv4(),
      title: 'New Voice Part Assignments',
      content: 'Voice part assignments for the new liturgical year have been updated. Please check your member profile for your assigned voice part.',
      priority: 'normal',
      is_pinned: false,
      target_roles: ['member'],
      created_by: coordinatorId,
      created_at: now,
      updated_at: now,
    },
  ];

  // System settings
  const settings: SystemSettings[] = [
    { id: uuidv4(), key: 'organization_name', value: 'Holy Infant Parish Choir', updated_at: now },
    { id: uuidv4(), key: 'default_grace_period', value: '15', description: 'Default grace period in minutes', updated_at: now },
    { id: uuidv4(), key: 'late_penalty_amount', value: '25', description: 'Default penalty for being late', updated_at: now },
    { id: uuidv4(), key: 'absence_penalty_amount', value: '50', description: 'Default penalty for absence', updated_at: now },
    { id: uuidv4(), key: 'geo_validation_enabled', value: 'true', description: 'Enable geo-location validation for attendance', updated_at: now },
    { id: uuidv4(), key: 'selfie_verification_enabled', value: 'false', description: 'Enable selfie verification for attendance', updated_at: now },
  ];

  return {
    users,
    sessions: [],
    events,
    eventAssignments: [],
    attendance,
    songs,
    songAssignments: [],
    songProgress: [],
    penaltyConfigs,
    penalties,
    payments: [],
    announcements,
    notifications: [],
    auditLogs: [],
    resources: [],
    settings,
    excuses: [],
  };
};

// Global database instance (in-memory)
let db: Database = initializeDatabase();

// Reset database (for testing)
export const resetDatabase = () => {
  db = initializeDatabase();
};

// ==================== DATABASE OPERATIONS ====================

// Users
export const getUsers = () => db.users;
export const getUserById = (id: string) => db.users.find(u => u.id === id);
export const getUserByEmail = (email: string) => db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
export const createUser = (user: Omit<User, 'id' | 'created_at' | 'updated_at' | 'qr_code'>) => {
  const newUser: User = {
    ...user,
    id: uuidv4(),
    qr_code: `HIC-${uuidv4().slice(0, 8).toUpperCase()}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.users.push(newUser);
  return newUser;
};
export const updateUser = (id: string, updates: Partial<User>) => {
  const index = db.users.findIndex(u => u.id === id);
  if (index !== -1) {
    db.users[index] = { ...db.users[index], ...updates, updated_at: new Date().toISOString() };
    return db.users[index];
  }
  return null;
};
export const deleteUser = (id: string) => {
  const index = db.users.findIndex(u => u.id === id);
  if (index !== -1) {
    db.users.splice(index, 1);
    return true;
  }
  return false;
};

// Sessions
export const getSessions = () => db.sessions;
export const getSessionByToken = (token: string) => db.sessions.find(s => s.token === token);
export const createSession = (userId: string) => {
  const session: Session = {
    id: uuidv4(),
    user_id: userId,
    token: uuidv4(),
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    created_at: new Date().toISOString(),
  };
  db.sessions.push(session);
  return session;
};
export const deleteSession = (token: string) => {
  const index = db.sessions.findIndex(s => s.token === token);
  if (index !== -1) {
    db.sessions.splice(index, 1);
    return true;
  }
  return false;
};
export const deleteUserSessions = (userId: string) => {
  db.sessions = db.sessions.filter(s => s.user_id !== userId);
};

// Events
export const getEvents = () => db.events;
export const getEventById = (id: string) => db.events.find(e => e.id === id);
export const getActiveEvents = () => db.events.filter(e => e.is_active);
export const getUpcomingEvents = (limit?: number) => {
  const now = new Date();
  const upcoming = db.events
    .filter(e => e.is_active && new Date(e.date) >= now)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  return limit ? upcoming.slice(0, limit) : upcoming;
};
export const createEvent = (event: Omit<Event, 'id' | 'created_at' | 'updated_at'>) => {
  const newEvent: Event = {
    ...event,
    id: uuidv4(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.events.push(newEvent);
  return newEvent;
};
export const updateEvent = (id: string, updates: Partial<Event>) => {
  const index = db.events.findIndex(e => e.id === id);
  if (index !== -1) {
    db.events[index] = { ...db.events[index], ...updates, updated_at: new Date().toISOString() };
    return db.events[index];
  }
  return null;
};
export const deleteEvent = (id: string) => {
  const index = db.events.findIndex(e => e.id === id);
  if (index !== -1) {
    db.events.splice(index, 1);
    return true;
  }
  return false;
};

// Event Assignments
export const getEventAssignments = () => db.eventAssignments;
export const getEventAssignmentsByEvent = (eventId: string) => 
  db.eventAssignments.filter(ea => ea.event_id === eventId);
export const getEventAssignmentsByMember = (memberId: string) => 
  db.eventAssignments.filter(ea => ea.member_id === memberId);
export const getEventAssignment = (eventId: string, memberId: string) =>
  db.eventAssignments.find(ea => ea.event_id === eventId && ea.member_id === memberId);
export const createEventAssignment = (assignment: Omit<EventAssignment, 'id' | 'created_at'>) => {
  // Check if already exists
  const existing = getEventAssignment(assignment.event_id, assignment.member_id);
  if (existing) return existing;
  
  const newAssignment: EventAssignment = {
    ...assignment,
    id: uuidv4(),
    created_at: new Date().toISOString(),
  };
  db.eventAssignments.push(newAssignment);
  return newAssignment;
};
export const deleteEventAssignment = (eventId: string, memberId: string) => {
  const index = db.eventAssignments.findIndex(
    ea => ea.event_id === eventId && ea.member_id === memberId
  );
  if (index !== -1) {
    db.eventAssignments.splice(index, 1);
    return true;
  }
  return false;
};
export const bulkAssignMembersToEvent = (eventId: string, memberIds: string[], assignedBy: string) => {
  const assignments: EventAssignment[] = [];
  for (const memberId of memberIds) {
    const assignment = createEventAssignment({
      event_id: eventId,
      member_id: memberId,
      assigned_by: assignedBy,
    });
    assignments.push(assignment);
  }
  return assignments;
};
export const clearEventAssignments = (eventId: string) => {
  db.eventAssignments = db.eventAssignments.filter(ea => ea.event_id !== eventId);
};

// Attendance
export const getAttendance = () => db.attendance;
export const getAttendanceByEvent = (eventId: string) => db.attendance.filter(a => a.event_id === eventId);
export const getAttendanceByMember = (memberId: string) => db.attendance.filter(a => a.member_id === memberId);
export const getAttendanceRecord = (eventId: string, memberId: string) => 
  db.attendance.find(a => a.event_id === eventId && a.member_id === memberId);
export const createAttendance = (attendance: Omit<Attendance, 'id' | 'created_at' | 'updated_at'>) => {
  const newAttendance: Attendance = {
    ...attendance,
    id: uuidv4(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.attendance.push(newAttendance);
  return newAttendance;
};
export const updateAttendance = (id: string, updates: Partial<Attendance>) => {
  const index = db.attendance.findIndex(a => a.id === id);
  if (index !== -1) {
    db.attendance[index] = { ...db.attendance[index], ...updates, updated_at: new Date().toISOString() };
    return db.attendance[index];
  }
  return null;
};

// Songs
export const getSongs = () => db.songs;
export const getSongById = (id: string) => db.songs.find(s => s.id === id);
export const getActiveSongs = () => db.songs.filter(s => s.is_active);
export const createSong = (song: Omit<Song, 'id' | 'created_at' | 'updated_at'>) => {
  const newSong: Song = {
    ...song,
    id: uuidv4(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.songs.push(newSong);
  return newSong;
};
export const updateSong = (id: string, updates: Partial<Song>) => {
  const index = db.songs.findIndex(s => s.id === id);
  if (index !== -1) {
    db.songs[index] = { ...db.songs[index], ...updates, updated_at: new Date().toISOString() };
    return db.songs[index];
  }
  return null;
};

// Song Assignments
export const getSongAssignments = () => db.songAssignments;
export const getSongAssignmentsByMember = (memberId: string) => 
  db.songAssignments.filter(sa => sa.assigned_to === memberId || sa.assigned_to === 'all');
export const createSongAssignment = (assignment: Omit<SongAssignment, 'id' | 'created_at'>) => {
  const newAssignment: SongAssignment = {
    ...assignment,
    id: uuidv4(),
    created_at: new Date().toISOString(),
  };
  db.songAssignments.push(newAssignment);
  return newAssignment;
};

// Song Progress
export const getSongProgress = () => db.songProgress;
export const getSongProgressByMember = (memberId: string) => db.songProgress.filter(sp => sp.member_id === memberId);
export const getSongProgressByMemberAndSong = (memberId: string, songId: string) => 
  db.songProgress.find(sp => sp.member_id === memberId && sp.song_id === songId);
export const createSongProgress = (progress: Omit<SongProgress, 'id' | 'updated_at'>) => {
  const newProgress: SongProgress = {
    ...progress,
    id: uuidv4(),
    updated_at: new Date().toISOString(),
  };
  db.songProgress.push(newProgress);
  return newProgress;
};
export const updateSongProgress = (id: string, updates: Partial<SongProgress>) => {
  const index = db.songProgress.findIndex(sp => sp.id === id);
  if (index !== -1) {
    db.songProgress[index] = { ...db.songProgress[index], ...updates, updated_at: new Date().toISOString() };
    return db.songProgress[index];
  }
  return null;
};
export const updateSongProgressByKeys = (songId: string, memberId: string, updates: Partial<SongProgress>) => {
  const index = db.songProgress.findIndex(sp => sp.song_id === songId && sp.member_id === memberId);
  if (index !== -1) {
    db.songProgress[index] = { ...db.songProgress[index], ...updates, updated_at: new Date().toISOString() };
    return db.songProgress[index];
  } else {
    const newProgress: SongProgress = {
      id: uuidv4(),
      song_id: songId,
      member_id: memberId,
      progress_percentage: updates.progress_percentage || 0,
      practice_confirmed: updates.practice_confirmed || false,
      updated_at: new Date().toISOString(),
    };
    db.songProgress.push(newProgress);
    return newProgress;
  }
};

// Penalty Configs
export const getPenaltyConfigs = () => db.penaltyConfigs;
export const getActivePenaltyConfigs = () => db.penaltyConfigs.filter(pc => pc.is_active);
export const updatePenaltyConfig = (id: string, updates: Partial<PenaltyConfig>) => {
  const index = db.penaltyConfigs.findIndex(pc => pc.id === id);
  if (index !== -1) {
    db.penaltyConfigs[index] = { ...db.penaltyConfigs[index], ...updates, updated_at: new Date().toISOString() };
    return db.penaltyConfigs[index];
  }
  return null;
};

// Penalties
export const getPenalties = () => db.penalties;
export const getPenaltyById = (id: string) => db.penalties.find(p => p.id === id);
export const getPenaltiesByMember = (memberId: string) => db.penalties.filter(p => p.member_id === memberId);
export const getPendingPenalties = () => db.penalties.filter(p => p.status === 'pending' || p.status === 'partial');
export const createPenalty = (penalty: Omit<Penalty, 'id' | 'created_at' | 'updated_at'>) => {
  const newPenalty: Penalty = {
    ...penalty,
    id: uuidv4(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.penalties.push(newPenalty);
  return newPenalty;
};
export const updatePenalty = (id: string, updates: Partial<Penalty>) => {
  const index = db.penalties.findIndex(p => p.id === id);
  if (index !== -1) {
    db.penalties[index] = { ...db.penalties[index], ...updates, updated_at: new Date().toISOString() };
    return db.penalties[index];
  }
  return null;
};

// Payments
export const getPayments = () => db.payments;
export const getPaymentsByMember = (memberId: string) => db.payments.filter(p => p.member_id === memberId);
export const createPayment = (payment: Omit<Payment, 'id' | 'receipt_number' | 'created_at'>) => {
  const receiptNumber = `RCP-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
  const newPayment: Payment = {
    ...payment,
    id: uuidv4(),
    receipt_number: receiptNumber,
    created_at: new Date().toISOString(),
  };
  db.payments.push(newPayment);
  return newPayment;
};

// Announcements
export const getAnnouncements = () => db.announcements;
export const getAnnouncementById = (id: string) => db.announcements.find(a => a.id === id);
export const getActiveAnnouncements = (role?: string) => {
  const now = new Date();
  return db.announcements.filter(a => {
    const notExpired = !a.expires_at || new Date(a.expires_at) > now;
    const roleMatch = !role || a.target_roles.includes(role as any);
    return notExpired && roleMatch;
  });
};
export const createAnnouncement = (announcement: Omit<Announcement, 'id' | 'created_at' | 'updated_at'>) => {
  const newAnnouncement: Announcement = {
    ...announcement,
    id: uuidv4(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.announcements.push(newAnnouncement);
  return newAnnouncement;
};
export const updateAnnouncement = (id: string, updates: Partial<Announcement>) => {
  const index = db.announcements.findIndex(a => a.id === id);
  if (index !== -1) {
    db.announcements[index] = { ...db.announcements[index], ...updates, updated_at: new Date().toISOString() };
    return db.announcements[index];
  }
  return null;
};

// Notifications
export const getNotifications = () => db.notifications;
export const getNotificationsByUser = (userId: string) => 
  db.notifications.filter(n => n.user_id === userId).sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
export const getUnreadNotifications = (userId: string) => 
  db.notifications.filter(n => n.user_id === userId && !n.is_read);
export const createNotification = (notification: Omit<Notification, 'id' | 'created_at'>) => {
  const newNotification: Notification = {
    ...notification,
    id: uuidv4(),
    created_at: new Date().toISOString(),
  };
  db.notifications.push(newNotification);
  return newNotification;
};
export const markNotificationRead = (id: string) => {
  const index = db.notifications.findIndex(n => n.id === id);
  if (index !== -1) {
    db.notifications[index].is_read = true;
    return db.notifications[index];
  }
  return null;
};
export const markAllNotificationsRead = (userId: string) => {
  db.notifications.forEach(n => {
    if (n.user_id === userId) n.is_read = true;
  });
};

// Audit Logs
export const getAuditLogs = () => db.auditLogs;
export const getRecentAuditLogs = (limit: number = 50) => 
  db.auditLogs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, limit);
export const createAuditLog = (log: Omit<AuditLog, 'id' | 'created_at'>) => {
  const newLog: AuditLog = {
    ...log,
    id: uuidv4(),
    created_at: new Date().toISOString(),
  };
  db.auditLogs.push(newLog);
  return newLog;
};

// Resources
export const getResources = () => db.resources;
export const createResource = (resource: Omit<Resource, 'id' | 'created_at'>) => {
  const newResource: Resource = {
    ...resource,
    id: uuidv4(),
    created_at: new Date().toISOString(),
  };
  db.resources.push(newResource);
  return newResource;
};

// Settings
export const getSettings = () => db.settings;
export const getSetting = (key: string) => db.settings.find(s => s.key === key);
export const updateSetting = (key: string, value: string, updatedBy?: string) => {
  const index = db.settings.findIndex(s => s.key === key);
  if (index !== -1) {
    db.settings[index] = { 
      ...db.settings[index], 
      value, 
      updated_by: updatedBy,
      updated_at: new Date().toISOString() 
    };
    return db.settings[index];
  } else {
    const newSetting: SystemSettings = {
      id: uuidv4(),
      key,
      value,
      updated_by: updatedBy,
      updated_at: new Date().toISOString(),
    };
    db.settings.push(newSetting);
    return newSetting;
  }
};

// Excuses
export const getExcuses = () => db.excuses;
export const getExcuseById = (id: string) => db.excuses.find(e => e.id === id);
export const getExcusesByMember = (memberId: string) => 
  db.excuses.filter(e => e.member_id === memberId).sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
export const getExcusesByEvent = (eventId: string) => 
  db.excuses.filter(e => e.event_id === eventId);
export const getPendingExcuses = () => 
  db.excuses.filter(e => e.status === 'pending').sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
export const createExcuse = (excuse: Omit<Excuse, 'id' | 'created_at' | 'updated_at' | 'status'>) => {
  const now = new Date().toISOString();
  const newExcuse: Excuse = {
    ...excuse,
    id: uuidv4(),
    status: 'pending',
    created_at: now,
    updated_at: now,
  };
  db.excuses.push(newExcuse);
  return newExcuse;
};
export const updateExcuse = (id: string, updates: Partial<Excuse>) => {
  const index = db.excuses.findIndex(e => e.id === id);
  if (index !== -1) {
    db.excuses[index] = { 
      ...db.excuses[index], 
      ...updates, 
      updated_at: new Date().toISOString() 
    };
    return db.excuses[index];
  }
  return null;
};
export const deleteExcuse = (id: string) => {
  const index = db.excuses.findIndex(e => e.id === id);
  if (index !== -1) {
    db.excuses.splice(index, 1);
    return true;
  }
  return false;
};

// Statistics helpers
export const getMemberStats = () => {
  const members = db.users.filter(u => u.role === 'member');
  return {
    total: members.length,
    active: members.filter(m => m.is_active).length,
    byVoicePart: members.reduce((acc, m) => {
      const part = m.voice_part || 'Unassigned';
      acc[part] = (acc[part] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
  };
};

export const getAttendanceStats = (eventId?: string, memberId?: string) => {
  let records = db.attendance;
  if (eventId) records = records.filter(a => a.event_id === eventId);
  if (memberId) records = records.filter(a => a.member_id === memberId);
  
  return {
    total: records.length,
    present: records.filter(a => a.status === 'present').length,
    late: records.filter(a => a.status === 'late').length,
    absent: records.filter(a => a.status === 'absent').length,
    excused: records.filter(a => a.status === 'excused').length,
  };
};

export const getFinancialStats = () => {
  const totalPenalties = db.penalties.reduce((sum, p) => sum + p.amount, 0);
  const totalPaid = db.payments.reduce((sum, p) => sum + p.amount, 0);
  const pending = db.penalties
    .filter(p => p.status === 'pending' || p.status === 'partial')
    .reduce((sum, p) => sum + p.amount, 0);
  
  return {
    totalPenalties,
    totalPaid,
    pending,
    collectionRate: totalPenalties > 0 ? (totalPaid / totalPenalties) * 100 : 0,
  };
};
