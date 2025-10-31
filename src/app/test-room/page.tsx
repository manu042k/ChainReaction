"use client";

import { useState } from "react";

export default function TestRoomPage() {
  const [roomCode, setRoomCode] = useState("");
  const [result, setResult] = useState("");

  const createRoom = async () => {
    try {
      const response = await fetch("/api/rooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: "test-user-123",
          userName: "Test User",
          maxPlayers: 4,
          boardSize: { rows: 9, cols: 6 },
        }),
      });

      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));

      if (data.room) {
        setRoomCode(data.room.roomCode);
      }
    } catch (error) {
      setResult(`Error: ${error}`);
    }
  };

  const joinRoom = async () => {
    if (!roomCode) return;

    try {
      const response = await fetch(`/api/rooms/${roomCode}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: "test-user-456",
          userName: "Test User 2",
        }),
      });

      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setResult(`Error: ${error}`);
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <h1 className="text-2xl font-bold mb-4">Test Room API</h1>

      <div className="space-y-4">
        <button
          onClick={createRoom}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Create Room
        </button>

        {roomCode && (
          <div>
            <p>Room Code: {roomCode}</p>
            <button
              onClick={joinRoom}
              className="bg-green-500 text-white px-4 py-2 rounded"
            >
              Join Room
            </button>
          </div>
        )}

        <div>
          <h2 className="text-lg font-semibold">Result:</h2>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
            {result}
          </pre>
        </div>
      </div>
    </div>
  );
}
