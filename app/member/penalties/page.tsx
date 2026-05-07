'use client';

import { useEffect, useState } from 'react';
import { DollarSign, Calendar, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import type { Penalty, Event, Payment } from '@/lib/types';

interface PenaltyWithEvent extends Penalty {
  event?: Event;
  payments?: Payment[];
}

function getStatusColor(status: string) {
  switch (status) {
    case 'paid': return 'bg-green-500/10 text-green-700 border-green-200';
    case 'partial': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
    case 'pending': return 'bg-red-500/10 text-red-700 border-red-200';
    case 'waived': return 'bg-blue-500/10 text-blue-700 border-blue-200';
    default: return 'bg-muted text-muted-foreground';
  }
}

function getPenaltyTypeLabel(type: string) {
  switch (type) {
    case 'absence': return 'Absence';
    case 'late': return 'Late Arrival';
    case 'misconduct': return 'Misconduct';
    case 'custom': return 'Custom';
    default: return type;
  }
}

export default function MemberPenaltiesPage() {
  const [penalties, setPenalties] = useState<PenaltyWithEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    paid: 0,
    pending: 0,
  });

  useEffect(() => {
    const fetchPenalties = async () => {
      try {
        const response = await fetch('/api/member/penalties');
        const result = await response.json();
        
        if (result.success) {
          setPenalties(result.data.penalties);
          setStats(result.data.stats);
        }
      } catch (err) {
        console.error('Failed to fetch penalties:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPenalties();
  }, []);

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  const paidPercentage = stats.total > 0 ? Math.round((stats.paid / stats.total) * 100) : 100;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">My Penalties</h1>
        <p className="text-muted-foreground">View and track your penalty records</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-muted">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {stats.total > 0 ? `₱${stats.total.toFixed(2)}` : '₱0.00'}
                </div>
                <p className="text-sm text-muted-foreground">Total Penalties</p>
              </div>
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
                <div className="text-2xl font-bold">
                  {stats.paid > 0 ? `₱${stats.paid.toFixed(2)}` : '₱0.00'}
                </div>
                <p className="text-sm text-muted-foreground">Paid</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={stats.pending > 0 ? 'border-destructive/50' : ''}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-red-500/10">
                <Clock className="h-5 w-5 text-red-700" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {stats.pending > 0 ? `₱${stats.pending.toFixed(2)}` : '₱0.00'}
                </div>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Progress */}
      {stats.total > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Payment Progress</span>
                <span className="font-medium">{paidPercentage}%</span>
              </div>
              <Progress value={paidPercentage} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Penalties List */}
      <Card>
        <CardHeader>
          <CardTitle>Penalty History</CardTitle>
          <CardDescription>Your penalty records and payment status</CardDescription>
        </CardHeader>
        <CardContent>
          {penalties.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-medium text-lg">No Penalties</h3>
              <p className="text-muted-foreground text-sm">
                Great job! You don&apos;t have any penalties.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {penalties.map(penalty => (
                <div 
                  key={penalty.id}
                  className="p-4 rounded-lg border bg-card"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className={`p-2.5 rounded-full ${getStatusColor(penalty.status)} self-start`}>
                      <DollarSign className="h-5 w-5" />
                    </div>
                    
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">₱{penalty.amount.toFixed(2)}</p>
                        <Badge variant="outline" className={getStatusColor(penalty.status)}>
                          {penalty.status}
                        </Badge>
                        <Badge variant="secondary">
                          {getPenaltyTypeLabel(penalty.penalty_type)}
                        </Badge>
                      </div>
                      
                      <p className="text-sm">{penalty.reason}</p>
                      
                      {penalty.event && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          {penalty.event.title} - {new Date(penalty.event.date).toLocaleDateString()}
                        </div>
                      )}
                      
                      {penalty.due_date && (
                        <p className="text-sm text-muted-foreground">
                          Due: {new Date(penalty.due_date).toLocaleDateString()}
                        </p>
                      )}
                      
                      <p className="text-xs text-muted-foreground">
                        Issued {new Date(penalty.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Instructions */}
      {stats.pending > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              Payment Instructions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>To settle your pending penalties, please:</p>
              <ol className="list-decimal list-inside space-y-1 ml-2">
                <li>Contact the choir treasurer during practice sessions</li>
                <li>Pay the amount in cash or via approved payment methods</li>
                <li>Keep your receipt for reference</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
