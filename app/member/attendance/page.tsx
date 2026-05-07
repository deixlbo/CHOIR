'use client';

import { useEffect, useState } from 'react';
import { 
  Calendar,
  CheckCircle2, 
  Clock, 
  XCircle, 
  AlertCircle,
  Filter,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import type { Event, Attendance } from '@/lib/types';

interface AttendanceRecord extends Attendance {
  event?: Event;
}

interface AttendanceData {
  records: AttendanceRecord[];
  stats: {
    total: number;
    present: number;
    late: number;
    absent: number;
    excused: number;
    attendanceRate: number;
  };
}

function getStatusColor(status: string) {
  switch (status) {
    case 'present': return 'bg-green-500/10 text-green-700 border-green-200';
    case 'late': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
    case 'absent': return 'bg-red-500/10 text-red-700 border-red-200';
    case 'excused': return 'bg-blue-500/10 text-blue-700 border-blue-200';
    default: return 'bg-muted text-muted-foreground';
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'present': return CheckCircle2;
    case 'late': return Clock;
    case 'absent': return XCircle;
    case 'excused': return AlertCircle;
    default: return Calendar;
  }
}

export default function MemberAttendancePage() {
  const [data, setData] = useState<AttendanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await fetch('/api/member/attendance');
        const result = await response.json();
        
        if (result.success) {
          setData(result.data);
        }
      } catch (err) {
        console.error('Failed to fetch attendance:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  const filteredRecords = data?.records.filter(record => {
    const matchesSearch = searchQuery === '' || 
      record.event?.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
    const matchesType = typeFilter === 'all' || record.event?.event_type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  }) || [];

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Attendance History</h1>
        <p className="text-muted-foreground">View your complete attendance record</p>
      </div>

      {/* Stats Cards */}
      {data && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold">{data.stats.attendanceRate}%</div>
                <p className="text-sm text-muted-foreground">Attendance Rate</p>
                <Progress value={data.stats.attendanceRate} className="mt-2 h-2" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-green-500/10">
                  <CheckCircle2 className="h-5 w-5 text-green-700" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{data.stats.present}</div>
                  <p className="text-sm text-muted-foreground">Present</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-yellow-500/10">
                  <Clock className="h-5 w-5 text-yellow-700" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{data.stats.late}</div>
                  <p className="text-sm text-muted-foreground">Late</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-red-500/10">
                  <XCircle className="h-5 w-5 text-red-700" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{data.stats.absent}</div>
                  <p className="text-sm text-muted-foreground">Absent</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-blue-500/10">
                  <AlertCircle className="h-5 w-5 text-blue-700" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{data.stats.excused}</div>
                  <p className="text-sm text-muted-foreground">Excused</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search events..." 
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="present">Present</SelectItem>
                <SelectItem value="late">Late</SelectItem>
                <SelectItem value="absent">Absent</SelectItem>
                <SelectItem value="excused">Excused</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Event Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="rehearsal">Rehearsal</SelectItem>
                <SelectItem value="mass">Mass</SelectItem>
                <SelectItem value="special_event">Special Event</SelectItem>
                <SelectItem value="meeting">Meeting</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Records List */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Records</CardTitle>
          <CardDescription>
            Showing {filteredRecords.length} of {data?.records.length || 0} records
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredRecords.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium text-lg">No Records Found</h3>
              <p className="text-muted-foreground text-sm">
                {data?.records.length === 0 
                  ? "You don't have any attendance records yet."
                  : "No records match your current filters."
                }
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRecords.map(record => {
                const StatusIcon = getStatusIcon(record.status);
                return (
                  <div 
                    key={record.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-lg border bg-card"
                  >
                    <div className={`p-2.5 rounded-full ${getStatusColor(record.status)} self-start sm:self-center`}>
                      <StatusIcon className="h-5 w-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{record.event?.title || 'Unknown Event'}</p>
                        <Badge variant="outline" className={getStatusColor(record.status)}>
                          {record.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span>
                          {record.event?.date ? new Date(record.event.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          }) : 'Unknown date'}
                        </span>
                        {record.event && (
                          <span>{record.event.start_time} - {record.event.end_time}</span>
                        )}
                      </div>
                      {record.check_in_time && (
                        <p className="text-sm text-muted-foreground">
                          Checked in at {new Date(record.check_in_time).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                          })} via {record.check_in_method.replace('_', ' ')}
                        </p>
                      )}
                      {record.notes && (
                        <p className="text-sm text-muted-foreground italic">Note: {record.notes}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      {record.event?.event_type && (
                        <Badge variant="secondary">
                          {record.event.event_type.replace('_', ' ')}
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
