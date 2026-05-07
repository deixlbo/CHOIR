import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { v4 as uuidv4 } from "uuid"
import type { Payment } from "@/lib/types"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { amount, paymentMethod, notes, receivedBy } = body
    
    const penalty = db.getPenaltyById(id)
    if (!penalty) {
      return NextResponse.json(
        { error: "Penalty not found" },
        { status: 404 }
      )
    }

    if (penalty.status === "paid") {
      return NextResponse.json(
        { error: "Penalty already paid" },
        { status: 400 }
      )
    }

    // Create payment record
    const payment: Payment = {
      id: uuidv4(),
      memberId: penalty.memberId,
      penaltyId: id,
      amount: amount || penalty.amount,
      paymentMethod: paymentMethod || "cash",
      receiptNumber: `RCP-${Date.now()}`,
      notes: notes || "",
      receivedBy: receivedBy || "admin",
      createdAt: new Date().toISOString()
    }

    db.addPayment(payment)

    // Update penalty status
    db.updatePenalty(id, {
      status: "paid",
      paidAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })

    return NextResponse.json({ 
      success: true, 
      payment,
      receiptNumber: payment.receiptNumber
    })
  } catch (error) {
    console.error("Failed to process payment:", error)
    return NextResponse.json(
      { error: "Failed to process payment" },
      { status: 500 }
    )
  }
}
