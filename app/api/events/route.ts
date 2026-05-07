import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { v4 as uuidv4 } from "uuid"
import type { Event, RecurrencePattern } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const active = searchParams.get("active")
    const upcoming = searchParams.get("upcoming")
    const month = searchParams.get("month")
    const year = searchParams.get("year")

    let events = db.getEvents()

    // Filter for active events (happening now)
    if (active === "true") {
      const now = new Date()
      events = events.filter(event => {
        const eventDate = new Date(event.date)
        const startTime = new Date(`${event.date}T${event.startTime}`)
        const endTime = new Date(`${event.date}T${event.endTime}`)
        return now >= startTime && now <= endTime
      })
    }

    // Filter for upcoming events
    if (upcoming === "true") {
      const now = new Date()
      events = events.filter(event => new Date(event.date) >= now)
      events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    }

    // Filter by month/year
    if (month && year) {
      events = events.filter(event => {
        const eventDate = new Date(event.date)
        return eventDate.getMonth() + 1 === parseInt(month) && 
               eventDate.getFullYear() === parseInt(year)
      })
    }

    return NextResponse.json({ events })
  } catch (error) {
    console.error("Failed to fetch events:", error)
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { 
      title, 
      description, 
      date, 
      startTime, 
      endTime, 
      location, 
      eventType,
      isRecurring,
      recurrencePattern,
      songs
    } = body

    // Validate required fields
    if (!title || !date || !startTime || !endTime || !eventType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const newEvent: Event = {
      id: uuidv4(),
      title,
      description: description || "",
      date,
      startTime,
      endTime,
      location: location || "",
      eventType,
      isRecurring: isRecurring || false,
      recurrencePattern: recurrencePattern as RecurrencePattern | undefined,
      songs: songs || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    db.addEvent(newEvent)

    // If recurring, generate future occurrences
    if (isRecurring && recurrencePattern) {
      generateRecurringEvents(newEvent, recurrencePattern)
    }

    return NextResponse.json({ 
      success: true, 
      event: newEvent 
    }, { status: 201 })
  } catch (error) {
    console.error("Failed to create event:", error)
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    )
  }
}

function generateRecurringEvents(baseEvent: Event, pattern: RecurrencePattern) {
  const startDate = new Date(baseEvent.date)
  const endDate = pattern.endDate ? new Date(pattern.endDate) : addMonths(startDate, 3)
  const occurrences: Event[] = []
  
  let currentDate = new Date(startDate)
  
  while (currentDate <= endDate && occurrences.length < 52) {
    // Skip the first occurrence as it's already created
    if (currentDate.getTime() !== startDate.getTime()) {
      const newEvent: Event = {
        ...baseEvent,
        id: uuidv4(),
        date: currentDate.toISOString().split("T")[0],
        parentEventId: baseEvent.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      db.addEvent(newEvent)
      occurrences.push(newEvent)
    }

    // Advance date based on frequency
    switch (pattern.frequency) {
      case "daily":
        currentDate.setDate(currentDate.getDate() + (pattern.interval || 1))
        break
      case "weekly":
        currentDate.setDate(currentDate.getDate() + 7 * (pattern.interval || 1))
        break
      case "monthly":
        currentDate.setMonth(currentDate.getMonth() + (pattern.interval || 1))
        break
    }
  }
}

function addMonths(date: Date, months: number): Date {
  const result = new Date(date)
  result.setMonth(result.getMonth() + months)
  return result
}
