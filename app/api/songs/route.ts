import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { v4 as uuidv4 } from "uuid"
import type { Song } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get("search")
    const category = searchParams.get("category")

    let songs = db.getSongs()

    if (search) {
      const searchLower = search.toLowerCase()
      songs = songs.filter(song =>
        song.title.toLowerCase().includes(searchLower) ||
        song.composer?.toLowerCase().includes(searchLower) ||
        song.lyrics?.toLowerCase().includes(searchLower)
      )
    }

    if (category && category !== "all") {
      songs = songs.filter(song => song.category === category)
    }

    return NextResponse.json({ songs })
  } catch (error) {
    console.error("Failed to fetch songs:", error)
    return NextResponse.json(
      { error: "Failed to fetch songs" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { 
      title, 
      composer, 
      arranger,
      category,
      lyrics,
      sheetMusicUrl,
      audioUrl,
      difficulty,
      duration,
      notes
    } = body

    if (!title) {
      return NextResponse.json(
        { error: "Song title is required" },
        { status: 400 }
      )
    }

    const newSong: Song = {
      id: uuidv4(),
      title,
      composer: composer || "",
      arranger: arranger || "",
      category: category || "hymn",
      lyrics: lyrics || "",
      sheetMusicUrl: sheetMusicUrl || "",
      audioUrl: audioUrl || "",
      difficulty: difficulty || "intermediate",
      duration: duration || 0,
      notes: notes || "",
      practiceCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    db.addSong(newSong)

    return NextResponse.json({ 
      success: true, 
      song: newSong 
    }, { status: 201 })
  } catch (error) {
    console.error("Failed to create song:", error)
    return NextResponse.json(
      { error: "Failed to create song" },
      { status: 500 }
    )
  }
}
