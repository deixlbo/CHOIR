import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get("type") || "attendance"
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const memberId = searchParams.get("memberId")

    const members = db.getMembers()
    const events = db.getEvents()
    const attendance = db.getAttendance()
    const penalties = db.getPenalties()

    // Filter by date range if provided
    let filteredAttendance = attendance
    let filteredEvents = events
    let filteredPenalties = penalties

    if (startDate) {
      const start = new Date(startDate)
      filteredAttendance = filteredAttendance.filter(a => new Date(a.checkInTime) >= start)
      filteredEvents = filteredEvents.filter(e => new Date(e.date) >= start)
      filteredPenalties = filteredPenalties.filter(p => new Date(p.createdAt) >= start)
    }

    if (endDate) {
      const end = new Date(endDate)
      filteredAttendance = filteredAttendance.filter(a => new Date(a.checkInTime) <= end)
      filteredEvents = filteredEvents.filter(e => new Date(e.date) <= end)
      filteredPenalties = filteredPenalties.filter(p => new Date(p.createdAt) <= end)
    }

    if (memberId) {
      filteredAttendance = filteredAttendance.filter(a => a.memberId === memberId)
      filteredPenalties = filteredPenalties.filter(p => p.memberId === memberId)
    }

    let report: Record<string, unknown> = {}

    switch (type) {
      case "attendance":
        // Attendance summary
        const totalEvents = filteredEvents.length
        const presentCount = filteredAttendance.filter(a => a.status === "present").length
        const lateCount = filteredAttendance.filter(a => a.status === "late").length
        const absentCount = (totalEvents * members.length) - filteredAttendance.length

        // Attendance by member
        const memberAttendance = members.map(member => {
          const memberRecords = filteredAttendance.filter(a => a.memberId === member.id)
          const present = memberRecords.filter(a => a.status === "present").length
          const late = memberRecords.filter(a => a.status === "late").length
          const absent = totalEvents - memberRecords.length

          return {
            memberId: member.id,
            memberName: `${member.firstName} ${member.lastName}`,
            present,
            late,
            absent,
            attendanceRate: totalEvents > 0 
              ? Math.round(((present + late) / totalEvents) * 100) 
              : 0
          }
        })

        // Monthly trend
        const monthlyTrend = getMonthlyTrend(filteredAttendance, filteredEvents)

        report = {
          summary: {
            totalEvents,
            totalMembers: members.length,
            presentCount,
            lateCount,
            absentCount,
            overallRate: totalEvents > 0 
              ? Math.round(((presentCount + lateCount) / (totalEvents * members.length)) * 100) 
              : 0
          },
          memberAttendance,
          monthlyTrend
        }
        break

      case "financial":
        const totalPenalties = filteredPenalties.reduce((sum, p) => sum + p.amount, 0)
        const paidPenalties = filteredPenalties
          .filter(p => p.status === "paid")
          .reduce((sum, p) => sum + p.amount, 0)
        const pendingPenalties = filteredPenalties
          .filter(p => p.status === "pending")
          .reduce((sum, p) => sum + p.amount, 0)

        // Penalties by type
        const penaltiesByType = PENALTY_TYPES.map(type => ({
          type: type.label,
          count: filteredPenalties.filter(p => p.type === type.value).length,
          amount: filteredPenalties
            .filter(p => p.type === type.value)
            .reduce((sum, p) => sum + p.amount, 0)
        }))

        // Member penalty summary
        const memberPenalties = members.map(member => {
          const memberPens = filteredPenalties.filter(p => p.memberId === member.id)
          return {
            memberId: member.id,
            memberName: `${member.firstName} ${member.lastName}`,
            totalPenalties: memberPens.length,
            totalAmount: memberPens.reduce((sum, p) => sum + p.amount, 0),
            paidAmount: memberPens
              .filter(p => p.status === "paid")
              .reduce((sum, p) => sum + p.amount, 0),
            pendingAmount: memberPens
              .filter(p => p.status === "pending")
              .reduce((sum, p) => sum + p.amount, 0)
          }
        }).filter(m => m.totalPenalties > 0)

        report = {
          summary: {
            totalPenalties,
            paidPenalties,
            pendingPenalties,
            collectionRate: totalPenalties > 0 
              ? Math.round((paidPenalties / totalPenalties) * 100) 
              : 0
          },
          penaltiesByType,
          memberPenalties
        }
        break

      case "member":
        // Member statistics
        const activeMembers = members.filter(m => m.status === "active").length
        const inactiveMembers = members.filter(m => m.status === "inactive").length

        // Members by voice part
        const membersByVoicePart = VOICE_PARTS.map(part => ({
          voicePart: part.label,
          count: members.filter(m => m.voicePart === part.value).length
        }))

        // Members by status
        const membersByStatus = [
          { status: "Active", count: activeMembers },
          { status: "Inactive", count: inactiveMembers }
        ]

        report = {
          summary: {
            totalMembers: members.length,
            activeMembers,
            inactiveMembers,
            activeRate: members.length > 0 
              ? Math.round((activeMembers / members.length) * 100) 
              : 0
          },
          membersByVoicePart,
          membersByStatus
        }
        break

      default:
        report = { error: "Invalid report type" }
    }

    return NextResponse.json({ report })
  } catch (error) {
    console.error("Failed to generate report:", error)
    return NextResponse.json(
      { error: "Failed to generate report" },
      { status: 500 }
    )
  }
}

function getMonthlyTrend(attendance: Array<{ checkInTime: string; status: string }>, events: Array<{ date: string }>) {
  const months: Record<string, { present: number; late: number; absent: number; total: number }> = {}
  
  // Get last 6 months
  for (let i = 5; i >= 0; i--) {
    const date = new Date()
    date.setMonth(date.getMonth() - i)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    months[key] = { present: 0, late: 0, absent: 0, total: 0 }
  }

  // Count events per month
  events.forEach(event => {
    const key = event.date.substring(0, 7)
    if (months[key]) {
      months[key].total++
    }
  })

  // Count attendance per month
  attendance.forEach(record => {
    const key = record.checkInTime.substring(0, 7)
    if (months[key]) {
      if (record.status === "present") months[key].present++
      else if (record.status === "late") months[key].late++
    }
  })

  return Object.entries(months).map(([month, data]) => ({
    month: new Date(month + "-01").toLocaleDateString("en-US", { month: "short" }),
    ...data
  }))
}

const PENALTY_TYPES = [
  { value: "late", label: "Late" },
  { value: "absent", label: "Absent" },
  { value: "uniform", label: "Uniform" },
  { value: "other", label: "Other" }
]

const VOICE_PARTS = [
  { value: "soprano", label: "Soprano" },
  { value: "alto", label: "Alto" },
  { value: "tenor", label: "Tenor" },
  { value: "bass", label: "Bass" }
]
