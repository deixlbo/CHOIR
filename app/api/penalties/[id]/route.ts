import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { v4 as uuidv4 } from "uuid"
import type { Payment } from "@/lib/types"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const penalty = db.getPenaltyById(id)
    
    if (!penalty) {
      return NextResponse.json(
        { error: "Penalty not found" },
        { status: 404 }
      )
    }

    const member = db.getMemberById(penalty.memberId)
    const payments = db.getPayments().filter(p => p.penaltyId === id)

    return NextResponse.json({ penalty, member, payments })
  } catch (error) {
    console.error("Failed to fetch penalty:", error)
    return NextResponse.json(
      { error: "Failed to fetch penalty" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    
    const penalty = db.getPenaltyById(id)
    if (!penalty) {
      return NextResponse.json(
        { error: "Penalty not found" },
        { status: 404 }
      )
    }

    const updatedPenalty = db.updatePenalty(id, {
      ...body,
      updatedAt: new Date().toISOString()
    })

    return NextResponse.json({ 
      success: true, 
      penalty: updatedPenalty 
    })
  } catch (error) {
    console.error("Failed to update penalty:", error)
    return NextResponse.json(
      { error: "Failed to update penalty" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const penalty = db.getPenaltyById(id)
    
    if (!penalty) {
      return NextResponse.json(
        { error: "Penalty not found" },
        { status: 404 }
      )
    }

    db.deletePenalty(id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to delete penalty:", error)
    return NextResponse.json(
      { error: "Failed to delete penalty" },
      { status: 500 }
    )
  }
}
