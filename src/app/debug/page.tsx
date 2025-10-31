"use client";

import { useSession } from "next-auth/react";
import { useOnlineGameState } from "../../hooks/useOnlineGameState";
import { useSocket } from "../../hooks/useSocket";

export default function DebugPage() {
  const { data: session, status } = useSession();
  const { isConnected, error: socketError } = useSocket();
  const { createRoom, isLoading, error } = useOnlineGameState();

  const handleCreateRoom = async () => {
    const room = await createRoom();
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <h1 className="text-2xl font-bold mb-4">Debug Page</h1>

      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Session Status</h2>
          <p>Status: {status}</p>
          <p>User: {session?.user?.name || "Not logged in"}</p>
          <p>Email: {session?.user?.email || "N/A"}</p>
          <p>ID: {session?.user?.id || "N/A"}</p>
        </div>

        <div>
          <h2 className="text-lg font-semibold">Socket Status</h2>
          <p>Connected: {isConnected ? "✅ Yes" : "❌ No"}</p>
          <p>Error: {socketError || "None"}</p>
        </div>

        <div>
          <h2 className="text-lg font-semibold">Room Creation</h2>
          <button
            onClick={handleCreateRoom}
            disabled={isLoading}
            className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {isLoading ? "Creating..." : "Create Room"}
          </button>
          {error && <p className="text-red-500 mt-2">Error: {error}</p>}
        </div>
      </div>
    </div>
  );
}
