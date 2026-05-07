import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const event = db.getEventById(id)
    
    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      )
    }

    // Get attendance records for this event
    const attendance = db.getAttendanceByEvent(id)

    return NextResponse.json({ event, attendance })
  } catch (error) {
    console.error("Failed to fetch event:", error)
    return NextResponse.json(
      { error: "Failed to fetch event" },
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
    
    const event = db.getEventById(id)
    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      )
    }

    const updatedEvent = db.updateEvent(id, {
      ...body,
      updatedAt: new Date().toISOString()
    })

    return NextResponse.json({ 
      success: true, 
      event: updatedEvent 
    })
  } catch (error) {
    console.error("Failed to update event:", error)
    return NextResponse.json(
      { error: "Failed to update event" },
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
    const event = db.getEventById(id)
    
    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      )
    }

    // Check for child recurring events
    const searchParams = request.nextUrl.searchParams
    const deleteAll = searchParams.get("deleteAll") === "true"

    if (deleteAll && event.isRecurring) {
      // Delete all related recurring events
      const events = db.getEvents()
      events.forEach(e => {
        if (e.parentEventId === id || e.id === id) {
          db.deleteEvent(e.id)
        }
      })
    } else {
      db.deleteEvent(id)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to delete event:", error)
    return NextResponse.json(
      { error: "Failed to delete event" },
      { status: 500 }
    )
  }
}
