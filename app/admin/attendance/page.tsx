'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { 
  QrCode, 
  Users, 
  CheckCircle, 
  Clock, 
  XCircle,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import { toast } from 'sonner';

import { AdminHeader } from '@/components/admin/admin-header';
import { QRScanner } from '@/components/attendance/qr-scanner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatDate, formatTime, getRelativeTime } from '@/lib/date-utils';
import { parseAttendanceQRData } from '@/lib/qrcode';
import type { Event, AttendanceRecord, User } from '@/lib/types';

const fetcher = (url: string) => fetch(url).then(res => res.json());

type SafeUser = Omit<User, 'password_hash'>;

export default function AttendancePage() {
  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [scannedMember, setScannedMember] = useState<SafeUser | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: eventsData } = useSWR<{ success: boolean; data: Event[] }>(
    '/api/events?upcoming=true',
    fetcher
  );

  const { data: attendanceData, mutate: mutateAttendance } = useSWR<{ 
    success: boolean; 
    data: AttendanceRecord[] 
  }>(
    selectedEvent ? `/api/attendance?event_id=${selectedEvent}` : null,
    fetcher
  );

  const { data: membersData } = useSWR<{ success: boolean; data: SafeUser[] }>(
    '/api/members?role=member&status=active',
    fetcher
  );

  const events = eventsData?.data || [];
  const attendance = attendanceData?.data || [];
  const members = membersData?.data || [];

  const currentEvent = events.find(e => e.id === selectedEvent);

  const getAttendanceStats = () => {
    const present = attendance.filter(a => a.status === 'present').length;
    const late = attendance.filter(a => a.status === 'late').length;
    const absent = attendance.filter(a => a.status === 'absent').length;
    const excused = attendance.filter(a => a.status === 'excused').length;
    const total = members.length;
    const notMarked = total - attendance.length;

    return { present, late, absent, excused, notMarked, total };
  };

  const stats = getAttendanceStats();

  const handleQRScan = async (data: string) => {
    const qrData = parseAttendanceQRData(data);
    
    if (!qrData) {
      toast.error('Invalid QR Code', {
        description: 'The scanned QR code is not valid.',
      });
      return;
    }

    // Find member by QR code
    const member = members.find(m => m.qr_code === qrData.qrCode);
    
    if (!member) {
      toast.error('Member not found', {
        description: 'No member found with this QR code.',
      });
      return;
    }

    // Check if already marked
    const existingAttendance = attendance.find(a => a.member_id === member.id);
    if (existingAttendance) {
      toast.info('Already marked', {
        description: `${member.first_name} ${member.last_name} has already been marked as ${existingAttendance.status}.`,
      });
      return;
    }

    setScannedMember(member);
    setShowConfirmDialog(true);
  };

  const handleConfirmAttendance = async () => {
    if (!scannedMember || !selectedEvent) return;

    setIsProcessing(true);
    try {
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: selectedEvent,
          member_id: scannedMember.id,
          check_in_method: 'qr_scan',
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('Attendance marked!', {
          description: `${scannedMember.first_name} ${scannedMember.last_name} - ${result.data.status}`,
        });
        mutateAttendance();
      } else {
        toast.error('Failed to mark attendance', {
          description: result.error,
        });
      }
    } catch {
      toast.error('Error', {
        description: 'An unexpected error occurred.',
      });
    } finally {
      setIsProcessing(false);
      setShowConfirmDialog(false);
      setScannedMember(null);
    }
  };

  const handleManualMark = async (memberId: string, status: 'present' | 'late' | 'absent' | 'excused') => {
    if (!selectedEvent) return;

    try {
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: selectedEvent,
          member_id: memberId,
          check_in_method: 'manual',
          status,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('Attendance marked');
        mutateAttendance();
      } else {
        toast.error('Failed', { description: result.error });
      }
    } catch {
      toast.error('Error');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present':
        return <Badge className="bg-success text-success-foreground">Present</Badge>;
      case 'late':
        return <Badge className="bg-warning text-warning-foreground">Late</Badge>;
      case 'absent':
        return <Badge className="bg-destructive text-destructive-foreground">Absent</Badge>;
      case 'excused':
        return <Badge variant="secondary">Excused</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <div className="flex flex-col min-h-screen">
      <AdminHeader 
        title="Attendance" 
        description="Mark and manage attendance for events"
      />
      
      <div className="flex-1 p-6 space-y-6">
        {/* Event Selection */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">Select Event:</span>
              </div>
              <Select value={selectedEvent} onValueChange={setSelectedEvent}>
                <SelectTrigger className="w-full sm:w-[300px]">
                  <SelectValue placeholder="Choose an event" />
                </SelectTrigger>
                <SelectContent>
                  {events.map((event) => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.title} - {formatDate(event.date)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {currentEvent && (
                <div className="text-sm text-muted-foreground">
                  {formatTime(currentEvent.start_time)} - {formatTime(currentEvent.end_time)}
                  <span className="ml-2 text-xs">
                    (Grace: {currentEvent.grace_period_minutes} min)
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {selectedEvent ? (
          <>
            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-5">
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-success/10">
                    <CheckCircle className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.present}</p>
                    <p className="text-xs text-muted-foreground">Present</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-warning/10">
                    <Clock className="w-5 h-5 text-warning" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.late}</p>
                    <p className="text-xs text-muted-foreground">Late</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-destructive/10">
                    <XCircle className="w-5 h-5 text-destructive" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.absent}</p>
                    <p className="text-xs text-muted-foreground">Absent</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-muted">
                    <AlertCircle className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.excused}</p>
                    <p className="text-xs text-muted-foreground">Excused</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.notMarked}</p>
                    <p className="text-xs text-muted-foreground">Not Marked</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="scanner" className="space-y-6">
              <TabsList>
                <TabsTrigger value="scanner">
                  <QrCode className="w-4 h-4 mr-2" />
                  QR Scanner
                </TabsTrigger>
                <TabsTrigger value="manual">
                  <Users className="w-4 h-4 mr-2" />
                  Manual Entry
                </TabsTrigger>
                <TabsTrigger value="records">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Records ({attendance.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="scanner">
                <div className="max-w-md mx-auto">
                  <QRScanner
                    onScan={handleQRScan}
                    onError={(error) => toast.error('Scanner Error', { description: error })}
                  />
                </div>
              </TabsContent>

              <TabsContent value="manual">
                <Card>
                  <CardHeader>
                    <CardTitle>Manual Attendance Entry</CardTitle>
                    <CardDescription>
                      Mark attendance manually for members
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Member</TableHead>
                          <TableHead>Voice Part</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {members.map((member) => {
                          const record = attendance.find(a => a.member_id === member.id);
                          return (
                            <TableRow key={member.id}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                      {getInitials(member.first_name, member.last_name)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="font-medium">
                                    {member.first_name} {member.last_name}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>{member.voice_part || '-'}</TableCell>
                              <TableCell>
                                {record ? getStatusBadge(record.status) : (
                                  <Badge variant="outline">Not Marked</Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-right">
                                {!record && (
                                  <div className="flex justify-end gap-1">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-7 text-success hover:text-success hover:bg-success/10"
                                      onClick={() => handleManualMark(member.id, 'present')}
                                    >
                                      Present
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-7 text-warning hover:text-warning hover:bg-warning/10"
                                      onClick={() => handleManualMark(member.id, 'late')}
                                    >
                                      Late
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                                      onClick={() => handleManualMark(member.id, 'absent')}
                                    >
                                      Absent
                                    </Button>
                                  </div>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="records">
                <Card>
                  <CardHeader>
                    <CardTitle>Attendance Records</CardTitle>
                    <CardDescription>
                      All attendance records for this event
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {attendance.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No attendance records yet
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Member</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Check-in Time</TableHead>
                            <TableHead>Method</TableHead>
                            <TableHead>Notes</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {attendance.map((record) => (
                            <TableRow key={record.id}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                      {record.member ? 
                                        getInitials(record.member.first_name, record.member.last_name) : 
                                        '??'
                                      }
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="font-medium">
                                    {record.member ? 
                                      `${record.member.first_name} ${record.member.last_name}` : 
                                      'Unknown'
                                    }
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>{getStatusBadge(record.status)}</TableCell>
                              <TableCell>
                                {record.check_in_time ? getRelativeTime(record.check_in_time) : '-'}
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="capitalize">
                                  {record.check_in_method.replace('_', ' ')}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {record.notes || '-'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <QrCode className="w-16 h-16 text-muted-foreground/50 mb-4" />
              <p className="text-lg font-medium text-muted-foreground">Select an event to manage attendance</p>
              <p className="text-sm text-muted-foreground">
                Choose an event from the dropdown above to start marking attendance
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Confirm Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Attendance</DialogTitle>
            <DialogDescription>
              Mark attendance for the following member?
            </DialogDescription>
          </DialogHeader>
          {scannedMember && (
            <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-primary/10 text-primary">
                  {getInitials(scannedMember.first_name, scannedMember.last_name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">
                  {scannedMember.first_name} {scannedMember.last_name}
                </p>
                <p className="text-sm text-muted-foreground">{scannedMember.email}</p>
                {scannedMember.voice_part && (
                  <Badge variant="outline" className="mt-1">{scannedMember.voice_part}</Badge>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmAttendance} disabled={isProcessing}>
              {isProcessing ? 'Processing...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
