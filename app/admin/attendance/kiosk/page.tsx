"use client"

import { useState, useEffect, useCallback } from "react"
import { QrScanner } from "@/components/attendance/qr-scanner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { 
  X, 
  CheckCircle2, 
  XCircle, 
  Clock,
  Music,
  AlertTriangle,
  Maximize,
  Minimize
} from "lucide-react"
import { useRouter } from "next/navigation"
import type { Member, Event, AttendanceRecord } from "@/lib/types"

interface ScanResult {
  success: boolean
  member?: Member
  status?: "present" | "late" | "absent"
  message: string
  timestamp: Date
}

export default function KioskModePage() {
  const router = useRouter()
  const [currentEvent, setCurrentEvent] = useState<Event | null>(null)
  const [recentScans, setRecentScans] = useState<ScanResult[]>([])
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [stats, setStats] = useState({
    present: 0,
    late: 0,
    totalMembers: 0
  })

  useEffect(() => {
    // Fetch today's active event
    const fetchActiveEvent = async () => {
      try {
        const res = await fetch("/api/events?active=true")
        if (res.ok) {
          const data = await res.json()
          if (data.events && data.events.length > 0) {
            setCurrentEvent(data.events[0])
          }
        }
      } catch (error) {
        console.error("Failed to fetch active event:", error)
      }
    }

    const fetchStats = async () => {
      try {
        const membersRes = await fetch("/api/members")
        if (membersRes.ok) {
          const data = await membersRes.json()
          setStats(prev => ({ ...prev, totalMembers: data.members?.length || 0 }))
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error)
      }
    }

    fetchActiveEvent()
    fetchStats()
  }, [])

  const handleScanSuccess = useCallback(async (memberId: string) => {
    if (!currentEvent) {
      setRecentScans(prev => [{
        success: false,
        message: "No active event. Please create an event first.",
        timestamp: new Date()
      }, ...prev.slice(0, 4)])
      return
    }

    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId,
          eventId: currentEvent.id,
          checkInMethod: "qr_scan"
        })
      })

      const data = await res.json()

      if (res.ok) {
        const scanResult: ScanResult = {
          success: true,
          member: data.member,
          status: data.status,
          message: data.status === "late" 
            ? `${data.member?.firstName} checked in LATE` 
            : `${data.member?.firstName} checked in successfully`,
          timestamp: new Date()
        }
        setRecentScans(prev => [scanResult, ...prev.slice(0, 4)])
        
        // Update stats
        if (data.status === "present") {
          setStats(prev => ({ ...prev, present: prev.present + 1 }))
        } else if (data.status === "late") {
          setStats(prev => ({ ...prev, late: prev.late + 1 }))
        }
      } else {
        setRecentScans(prev => [{
          success: false,
          message: data.error || "Check-in failed",
          timestamp: new Date()
        }, ...prev.slice(0, 4)])
      }
    } catch (error) {
      setRecentScans(prev => [{
        success: false,
        message: "Network error. Please try again.",
        timestamp: new Date()
      }, ...prev.slice(0, 4)])
    }
  }, [currentEvent])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const exitKiosk = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen()
    }
    router.push("/admin/attendance")
  }

  return (
    <div className="min-h-screen bg-sidebar text-white flex flex-col">
      {/* Header */}
      <header className="bg-primary/20 border-b border-primary/30 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
              <Music className="h-6 w-6 text-sidebar" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Holy Infant Choir</h1>
              <p className="text-sm text-white/70">Attendance Kiosk Mode</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={toggleFullscreen}
            >
              {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={exitKiosk}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
          {/* Left Side - Scanner */}
          <div className="flex flex-col gap-4">
            <Card className="bg-white/5 border-white/10">
              <CardContent className="p-4">
                {currentEvent ? (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
                      <CheckCircle2 className="h-5 w-5 text-success" />
                    </div>
                    <div>
                      <p className="text-sm text-white/70">Active Event</p>
                      <p className="font-semibold text-white">{currentEvent.title}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-warning/20 flex items-center justify-center">
                      <AlertTriangle className="h-5 w-5 text-warning" />
                    </div>
                    <div>
                      <p className="text-sm text-white/70">No Active Event</p>
                      <p className="font-semibold text-white">Create an event to start</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex-1 bg-black/30 rounded-xl overflow-hidden">
              <QrScanner 
                onScanSuccess={handleScanSuccess}
                className="h-full min-h-[400px]"
              />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="bg-success/20 border-success/30">
                <CardContent className="p-4 text-center">
                  <p className="text-3xl font-bold text-success">{stats.present}</p>
                  <p className="text-sm text-white/70">Present</p>
                </CardContent>
              </Card>
              <Card className="bg-warning/20 border-warning/30">
                <CardContent className="p-4 text-center">
                  <p className="text-3xl font-bold text-warning">{stats.late}</p>
                  <p className="text-sm text-white/70">Late</p>
                </CardContent>
              </Card>
              <Card className="bg-white/10 border-white/20">
                <CardContent className="p-4 text-center">
                  <p className="text-3xl font-bold text-white">{stats.totalMembers}</p>
                  <p className="text-sm text-white/70">Total</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Side - Recent Scans */}
          <div className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-white/90">Recent Check-ins</h2>
            <div className="flex-1 space-y-3 overflow-y-auto">
              {recentScans.length === 0 ? (
                <Card className="bg-white/5 border-white/10">
                  <CardContent className="p-8 text-center">
                    <Clock className="h-12 w-12 text-white/30 mx-auto mb-3" />
                    <p className="text-white/50">Waiting for scans...</p>
                    <p className="text-sm text-white/30 mt-1">
                      Scan a QR code to check in members
                    </p>
                  </CardContent>
                </Card>
              ) : (
                recentScans.map((scan, index) => (
                  <Card 
                    key={index}
                    className={`border transition-all duration-300 ${
                      scan.success 
                        ? scan.status === "late"
                          ? "bg-warning/20 border-warning/30"
                          : "bg-success/20 border-success/30"
                        : "bg-destructive/20 border-destructive/30"
                    } ${index === 0 ? "scale-105 shadow-lg" : ""}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          scan.success
                            ? scan.status === "late"
                              ? "bg-warning/30"
                              : "bg-success/30"
                            : "bg-destructive/30"
                        }`}>
                          {scan.success ? (
                            scan.status === "late" ? (
                              <Clock className="h-6 w-6 text-warning" />
                            ) : (
                              <CheckCircle2 className="h-6 w-6 text-success" />
                            )
                          ) : (
                            <XCircle className="h-6 w-6 text-destructive" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-white">
                            {scan.member 
                              ? `${scan.member.firstName} ${scan.member.lastName}`
                              : scan.success ? "Unknown Member" : "Error"
                            }
                          </p>
                          <p className={`text-sm ${
                            scan.success
                              ? scan.status === "late"
                                ? "text-warning"
                                : "text-success"
                              : "text-destructive"
                          }`}>
                            {scan.message}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-white/50">
                            {scan.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Current Time */}
            <Card className="bg-primary/20 border-primary/30">
              <CardContent className="p-6 text-center">
                <p className="text-4xl font-bold text-white font-mono">
                  {new Date().toLocaleTimeString()}
                </p>
                <p className="text-white/70 mt-1">
                  {new Date().toLocaleDateString("en-US", { 
                    weekday: "long", 
                    year: "numeric", 
                    month: "long", 
                    day: "numeric" 
                  })}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
