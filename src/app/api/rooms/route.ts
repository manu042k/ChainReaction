import { NextRequest, NextResponse } from "next/server";
import { getDb } from "../../../lib/mongodb";
import { GameRoom, RoomCreateRequest } from "../../../types/online";
import { ChainReactionEngine } from "../../../components/game/ChainReactionEngine";

// Generate a 6-digit room code
function generateRoomCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// POST /api/rooms - Create a new room
export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    const roomsCollection = db.collection<GameRoom>("rooms");

    const body: RoomCreateRequest = await request.json();
    const {
      userId,
      userName,
      maxPlayers = 4,
      boardSize = { rows: 9, cols: 6 },
    } = body;

    // Generate unique room code
    let roomCode: string;
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      roomCode = generateRoomCode();
      const existingRoom = await roomsCollection.findOne({ roomCode });
      if (!existingRoom) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      return NextResponse.json(
        { error: "Failed to generate unique room code" },
        { status: 500 }
      );
    }

    // Create the room
    const newRoom: Omit<GameRoom, "_id"> = {
      roomCode: roomCode!,
      hostId: userId,
      players: [
        {
          id: `${userId}_${Date.now()}`,
          userId,
          playerIndex: 0,
          name: userName,
          isConnected: true,
          isBot: false,
          joinedAt: new Date(),
          lastSeen: new Date(),
        },
      ],
      gameState: null,
      status: "waiting",
      maxPlayers,
      createdAt: new Date(),
      updatedAt: new Date(),
      settings: {
        boardSize,
        timeLimit: 0, // No time limit for now
      },
    };

    const result = await roomsCollection.insertOne(newRoom);
    const createdRoom = await roomsCollection.findOne({
      _id: result.insertedId,
    });

    return NextResponse.json({ room: createdRoom }, { status: 201 });
  } catch (error) {
    console.error("Error creating room:", error);
    return NextResponse.json(
      { error: "Failed to create room" },
      { status: 500 }
    );
  }
}

// GET /api/rooms?roomCode=ABC123 - Get room by code
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const roomCode = searchParams.get("roomCode");

    if (!roomCode) {
      return NextResponse.json(
        { error: "Room code is required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const roomsCollection = db.collection<GameRoom>("rooms");
    const room = await roomsCollection.findOne({ roomCode });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    return NextResponse.json({ room });
  } catch (error) {
    console.error("Error fetching room:", error);
    return NextResponse.json(
      { error: "Failed to fetch room" },
      { status: 500 }
    );
  }
}
