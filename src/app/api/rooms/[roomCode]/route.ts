import { NextRequest, NextResponse } from "next/server";
import { getDb } from "../../../../lib/mongodb";
import { GameRoom, RoomJoinRequest } from "../../../../types/online";

// PUT /api/rooms/[roomCode] - Join a room
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ roomCode: string }> }
) {
  try {
    const { roomCode } = await params;
    const body: RoomJoinRequest = await request.json();
    const { userId, userName } = body;

    const db = await getDb();
    const roomsCollection = db.collection<GameRoom>("rooms");

    const room = await roomsCollection.findOne({ roomCode });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    // Check if room is full
    if (room.players.length >= room.maxPlayers) {
      return NextResponse.json({ error: "Room is full" }, { status: 400 });
    }

    // Check if game has already started
    if (room.status === "playing") {
      return NextResponse.json(
        { error: "Game has already started" },
        { status: 400 }
      );
    }

    // Check if user is already in the room
    const existingPlayer = room.players.find((p) => p.userId === userId);
    if (existingPlayer) {
      // Update connection status
      await roomsCollection.updateOne(
        { roomCode, "players.userId": userId },
        {
          $set: {
            "players.$.isConnected": true,
            "players.$.lastSeen": new Date(),
            updatedAt: new Date(),
          },
        }
      );

      const updatedRoom = await roomsCollection.findOne({ roomCode });
      return NextResponse.json({ room: updatedRoom });
    }

    // Add new player
    const newPlayer = {
      id: `${userId}_${Date.now()}`,
      userId,
      playerIndex: room.players.length,
      name: userName,
      isConnected: true,
      isBot: false,
      joinedAt: new Date(),
      lastSeen: new Date(),
    };

    await roomsCollection.updateOne(
      { roomCode },
      {
        $push: { players: newPlayer },
        $set: { updatedAt: new Date() },
      }
    );

    const updatedRoom = await roomsCollection.findOne({ roomCode });
    return NextResponse.json({ room: updatedRoom });
  } catch (error) {
    console.error("Error joining room:", error);
    return NextResponse.json({ error: "Failed to join room" }, { status: 500 });
  }
}

// DELETE /api/rooms/[roomCode] - Leave a room
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ roomCode: string }> }
) {
  try {
    const { roomCode } = await params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const roomsCollection = db.collection<GameRoom>("rooms");

    const room = await roomsCollection.findOne({ roomCode });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    // If it's the host leaving, transfer host to another player or delete room
    if (room.hostId === userId) {
      if (room.players.length === 1) {
        // Delete room if only host is in it
        await roomsCollection.deleteOne({ roomCode });
        return NextResponse.json({ message: "Room deleted" });
      } else {
        // Transfer host to another player
        const newHost = room.players.find((p) => p.userId !== userId);
        if (newHost) {
          await roomsCollection.updateOne(
            { roomCode },
            {
              $set: {
                hostId: newHost.userId,
                updatedAt: new Date(),
              },
            }
          );
        }
      }
    }

    // Remove player from room
    await roomsCollection.updateOne(
      { roomCode },
      {
        $pull: { players: { userId } },
        $set: { updatedAt: new Date() },
      }
    );

    return NextResponse.json({ message: "Left room successfully" });
  } catch (error) {
    console.error("Error leaving room:", error);
    return NextResponse.json(
      { error: "Failed to leave room" },
      { status: 500 }
    );
  }
}
