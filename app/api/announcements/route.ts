import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { v4 as uuidv4 } from "uuid"
import type { Announcement } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const pinned = searchParams.get("pinned")
    const active = searchParams.get("active")

    let announcements = db.getAnnouncements()

    if (pinned === "true") {
      announcements = announcements.filter(a => a.isPinned)
    }

    if (active === "true") {
      const now = new Date()
      announcements = announcements.filter(a => {
        if (a.expiresAt && new Date(a.expiresAt) < now) return false
        return true
      })
    }

    // Sort by pinned first, then by date
    announcements.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })

    return NextResponse.json({ announcements })
  } catch (error) {
    console.error("Failed to fetch announcements:", error)
    return NextResponse.json(
      { error: "Failed to fetch announcements" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, content, priority, isPinned, expiresAt, targetAudience } = body

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      )
    }

    const newAnnouncement: Announcement = {
      id: uuidv4(),
      title,
      content,
      priority: priority || "normal",
      isPinned: isPinned || false,
      expiresAt: expiresAt || null,
      targetAudience: targetAudience || "all",
      createdBy: "admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    db.addAnnouncement(newAnnouncement)

    return NextResponse.json({ 
      success: true, 
      announcement: newAnnouncement 
    }, { status: 201 })
  } catch (error) {
    console.error("Failed to create announcement:", error)
    return NextResponse.json(
      { error: "Failed to create announcement" },
      { status: 500 }
    )
  }
}
