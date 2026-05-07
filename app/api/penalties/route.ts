import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { v4 as uuidv4 } from "uuid"
import type { Penalty } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const memberId = searchParams.get("memberId")
    const status = searchParams.get("status")
    const type = searchParams.get("type")

    let penalties = db.getPenalties()

    if (memberId) {
      penalties = penalties.filter(p => p.memberId === memberId)
    }

    if (status && status !== "all") {
      penalties = penalties.filter(p => p.status === status)
    }

    if (type && type !== "all") {
      penalties = penalties.filter(p => p.type === type)
    }

    // Sort by date descending
    penalties.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )

    // Calculate totals
    const totalAmount = penalties.reduce((sum, p) => sum + p.amount, 0)
    const paidAmount = penalties
      .filter(p => p.status === "paid")
      .reduce((sum, p) => sum + p.amount, 0)
    const pendingAmount = penalties
      .filter(p => p.status === "pending")
      .reduce((sum, p) => sum + p.amount, 0)

    return NextResponse.json({ 
      penalties,
      summary: {
        total: totalAmount,
        paid: paidAmount,
        pending: pendingAmount
      }
    })
  } catch (error) {
    console.error("Failed to fetch penalties:", error)
    return NextResponse.json(
      { error: "Failed to fetch penalties" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { memberId, type, amount, reason, eventId, attendanceId } = body

    if (!memberId || !type || amount === undefined) {
      return NextResponse.json(
        { error: "Member ID, type, and amount are required" },
        { status: 400 }
      )
    }

    const member = db.getMemberById(memberId)
    if (!member) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      )
    }

    const newPenalty: Penalty = {
      id: uuidv4(),
      memberId,
      type,
      amount,
      reason: reason || "",
      eventId: eventId || undefined,
      attendanceId: attendanceId || undefined,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    db.addPenalty(newPenalty)

    return NextResponse.json({ 
      success: true, 
      penalty: newPenalty 
    }, { status: 201 })
  } catch (error) {
    console.error("Failed to create penalty:", error)
    return NextResponse.json(
      { error: "Failed to create penalty" },
      { status: 500 }
    )
  }
}
