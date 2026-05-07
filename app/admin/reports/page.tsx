"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts"
import { 
  FileText, 
  Download, 
  Calendar,
  Users,
  TrendingUp,
  DollarSign,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw
} from "lucide-react"
import { exportToPDF, exportToExcel, exportToCSV } from "@/lib/export"

const CHART_COLORS = {
  primary: "#1D4ED8",
  accent: "#FBBF24",
  success: "#10B981",
  warning: "#F97316",
  destructive: "#EF4444",
  muted: "#6B7280"
}

export default function ReportsPage() {
  const [reportType, setReportType] = useState("attendance")
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" })
  const [report, setReport] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchReport()
  }, [reportType, dateRange])

  const fetchReport = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ type: reportType })
      if (dateRange.startDate) params.append("startDate", dateRange.startDate)
      if (dateRange.endDate) params.append("endDate", dateRange.endDate)

      const res = await fetch(`/api/reports?${params}`)
      if (res.ok) {
        const data = await res.json()
        setReport(data.report)
      }
    } catch (error) {
      console.error("Failed to fetch report:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async (format: "pdf" | "excel" | "csv") => {
    if (!report) return

    const title = `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`
    const filename = `holy-infant-choir-${reportType}-report`

    try {
      switch (format) {
        case "pdf":
          await exportToPDF(report, title, filename)
          break
        case "excel":
          exportToExcel(report, filename)
          break
        case "csv":
          exportToCSV(report, filename)
          break
      }
    } catch (error) {
      console.error("Export failed:", error)
    }
  }

  const attendanceSummary = report?.summary as {
    totalEvents?: number
    totalMembers?: number
    presentCount?: number
    lateCount?: number
    absentCount?: number
    overallRate?: number
  } | undefined

  const financialSummary = report?.summary as {
    totalPenalties?: number
    paidPenalties?: number
    pendingPenalties?: number
    collectionRate?: number
  } | undefined

  const memberSummary = report?.summary as {
    totalMembers?: number
    activeMembers?: number
    inactiveMembers?: number
    activeRate?: number
  } | undefined

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground">View attendance, financial, and member reports</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => handleExport("csv")} className="gap-2">
            <Download className="h-4 w-4" />
            CSV
          </Button>
          <Button variant="outline" onClick={() => handleExport("excel")} className="gap-2">
            <Download className="h-4 w-4" />
            Excel
          </Button>
          <Button onClick={() => handleExport("pdf")} className="gap-2">
            <FileText className="h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="space-y-2">
              <Label>Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="attendance">Attendance Report</SelectItem>
                  <SelectItem value="financial">Financial Report</SelectItem>
                  <SelectItem value="member">Member Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
              />
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={fetchReport} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : report ? (
        <>
          {/* Summary Cards */}
          {reportType === "attendance" && attendanceSummary && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Events</p>
                      <p className="text-2xl font-bold text-foreground">{attendanceSummary.totalEvents}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center">
                      <CheckCircle2 className="h-6 w-6 text-success" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Present</p>
                      <p className="text-2xl font-bold text-success">{attendanceSummary.presentCount}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center">
                      <Clock className="h-6 w-6 text-warning" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Late</p>
                      <p className="text-2xl font-bold text-warning">{attendanceSummary.lateCount}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Overall Rate</p>
                      <p className="text-2xl font-bold text-foreground">{attendanceSummary.overallRate}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {reportType === "financial" && financialSummary && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Penalties</p>
                      <p className="text-2xl font-bold text-foreground">
                        PHP {(financialSummary.totalPenalties || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center">
                      <CheckCircle2 className="h-6 w-6 text-success" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Collected</p>
                      <p className="text-2xl font-bold text-success">
                        PHP {(financialSummary.paidPenalties || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center">
                      <Clock className="h-6 w-6 text-warning" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Pending</p>
                      <p className="text-2xl font-bold text-warning">
                        PHP {(financialSummary.pendingPenalties || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Collection Rate</p>
                      <p className="text-2xl font-bold text-foreground">{financialSummary.collectionRate}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {reportType === "member" && memberSummary && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                      <Users className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Members</p>
                      <p className="text-2xl font-bold text-foreground">{memberSummary.totalMembers}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center">
                      <CheckCircle2 className="h-6 w-6 text-success" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Active</p>
                      <p className="text-2xl font-bold text-success">{memberSummary.activeMembers}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                      <XCircle className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Inactive</p>
                      <p className="text-2xl font-bold text-muted-foreground">{memberSummary.inactiveMembers}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Active Rate</p>
                      <p className="text-2xl font-bold text-foreground">{memberSummary.activeRate}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            {reportType === "attendance" && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Monthly Attendance Trend</CardTitle>
                    <CardDescription>Attendance statistics over the past months</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={(report?.monthlyTrend as Array<Record<string, unknown>>) || []}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="present" 
                            stroke={CHART_COLORS.success} 
                            name="Present"
                            strokeWidth={2}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="late" 
                            stroke={CHART_COLORS.warning} 
                            name="Late"
                            strokeWidth={2}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Attendance Distribution</CardTitle>
                    <CardDescription>Overview of attendance statuses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: "Present", value: attendanceSummary?.presentCount || 0 },
                              { name: "Late", value: attendanceSummary?.lateCount || 0 },
                              { name: "Absent", value: attendanceSummary?.absentCount || 0 }
                            ]}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            dataKey="value"
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          >
                            <Cell fill={CHART_COLORS.success} />
                            <Cell fill={CHART_COLORS.warning} />
                            <Cell fill={CHART_COLORS.destructive} />
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {reportType === "financial" && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Penalties by Type</CardTitle>
                    <CardDescription>Distribution of penalty types</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={(report?.penaltiesByType as Array<Record<string, unknown>>) || []}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="type" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="amount" fill={CHART_COLORS.primary} name="Amount (PHP)" />
                          <Bar dataKey="count" fill={CHART_COLORS.accent} name="Count" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Collection Status</CardTitle>
                    <CardDescription>Paid vs Pending penalties</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: "Collected", value: financialSummary?.paidPenalties || 0 },
                              { name: "Pending", value: financialSummary?.pendingPenalties || 0 }
                            ]}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            dataKey="value"
                            label={({ name, value }) => `${name}: PHP ${value.toLocaleString()}`}
                          >
                            <Cell fill={CHART_COLORS.success} />
                            <Cell fill={CHART_COLORS.warning} />
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {reportType === "member" && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Members by Voice Part</CardTitle>
                    <CardDescription>Distribution across voice sections</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={(report?.membersByVoicePart as Array<Record<string, unknown>>) || []}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="voicePart" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="count" fill={CHART_COLORS.primary} name="Members" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Member Status</CardTitle>
                    <CardDescription>Active vs Inactive members</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={(report?.membersByStatus as Array<Record<string, unknown>>) || []}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            dataKey="count"
                            nameKey="status"
                            label={({ status, count }) => `${status}: ${count}`}
                          >
                            <Cell fill={CHART_COLORS.success} />
                            <Cell fill={CHART_COLORS.muted} />
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Data Tables */}
          {reportType === "attendance" && (report?.memberAttendance as Array<Record<string, unknown>>)?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Member Attendance Details</CardTitle>
                <CardDescription>Individual attendance statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead className="text-center">Present</TableHead>
                      <TableHead className="text-center">Late</TableHead>
                      <TableHead className="text-center">Absent</TableHead>
                      <TableHead className="text-center">Rate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {((report?.memberAttendance as Array<{
                      memberId: string
                      memberName: string
                      present: number
                      late: number
                      absent: number
                      attendanceRate: number
                    }>) || []).map((member) => (
                      <TableRow key={member.memberId}>
                        <TableCell className="font-medium">{member.memberName}</TableCell>
                        <TableCell className="text-center text-success">{member.present}</TableCell>
                        <TableCell className="text-center text-warning">{member.late}</TableCell>
                        <TableCell className="text-center text-destructive">{member.absent}</TableCell>
                        <TableCell className="text-center">
                          <Badge 
                            variant={member.attendanceRate >= 80 ? "default" : "destructive"}
                            className={member.attendanceRate >= 80 ? "bg-success" : ""}
                          >
                            {member.attendanceRate}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground">No Report Data</h3>
            <p className="text-muted-foreground mt-1">
              Select a report type and date range to generate a report
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
