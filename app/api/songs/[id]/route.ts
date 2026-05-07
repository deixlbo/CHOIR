import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const song = db.getSongById(id)
    
    if (!song) {
      return NextResponse.json(
        { error: "Song not found" },
        { status: 404 }
      )
    }

    // Get assignments for this song
    const assignments = db.getSongAssignments().filter(a => a.songId === id)

    return NextResponse.json({ song, assignments })
  } catch (error) {
    console.error("Failed to fetch song:", error)
    return NextResponse.json(
      { error: "Failed to fetch song" },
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
    
    const song = db.getSongById(id)
    if (!song) {
      return NextResponse.json(
        { error: "Song not found" },
        { status: 404 }
      )
    }

    const updatedSong = db.updateSong(id, {
      ...body,
      updatedAt: new Date().toISOString()
    })

    return NextResponse.json({ 
      success: true, 
      song: updatedSong 
    })
  } catch (error) {
    console.error("Failed to update song:", error)
    return NextResponse.json(
      { error: "Failed to update song" },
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
    const song = db.getSongById(id)
    
    if (!song) {
      return NextResponse.json(
        { error: "Song not found" },
        { status: 404 }
      )
    }

    db.deleteSong(id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to delete song:", error)
    return NextResponse.json(
      { error: "Failed to delete song" },
      { status: 500 }
    )
  }
}
