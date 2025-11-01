"use client";

import React, { useEffect, useState } from "react";
import { useOnlineGameState } from "../../hooks/useOnlineGameState";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const OnlineGameLobby: React.FC = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const {
    currentRoom,
    currentPlayer,
    isLoading,
    error,
    isConnected,
    createRoom,
    joinRoom,
    leaveRoom,
    startGame,
  } = useOnlineGameState();

  const [roomCode, setRoomCode] = useState("");
  const [showJoinForm, setShowJoinForm] = useState(false);

  // Redirect to game when room status becomes playing
  useEffect(() => {
    if (currentRoom?.status === "playing") {
      router.push(`/game?mode=online&room=${currentRoom.roomCode}`);
    }
  }, [currentRoom?.status, currentRoom?.roomCode, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground mx-auto mb-4"></div>
          <p className="text-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">
            Please sign in to play online
          </h1>
          <a
            href="/auth/signin"
            className="bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  // If in a room, show room details
  if (currentRoom) {
    // Ensure room has settings with defaults
    const roomWithDefaults = {
      ...currentRoom,
      settings: currentRoom.settings || {
        boardSize: { rows: 9, cols: 6 },
        timeLimit: 0,
      },
    };

    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Online Game Lobby</h1>
            <div className="flex items-center gap-4">
              <div
                className={`flex items-center gap-2 ${
                  isConnected ? "text-green-500" : "text-red-500"
                }`}
              >
                <div
                  className={`w-3 h-3 rounded-full ${
                    isConnected ? "bg-green-500" : "bg-red-500"
                  }`}
                ></div>
                <span className="text-sm">
                  {isConnected ? "Connected" : "Disconnected"}
                </span>
              </div>
              <button
                onClick={leaveRoom}
                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
              >
                Leave Room
              </button>
            </div>
          </div>

          {/* Room Info */}
          <div className="bg-muted/20 rounded-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">
                Room: {roomWithDefaults.roomCode}
              </h2>
              <span className="text-sm text-muted-foreground">
                {roomWithDefaults.players.length}/{roomWithDefaults.maxPlayers}{" "}
                players
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium mb-2">Game Settings</h3>
                <p className="text-sm text-muted-foreground">
                  Board Size: {roomWithDefaults.settings.boardSize.rows} ×{" "}
                  {roomWithDefaults.settings.boardSize.cols}
                </p>
              </div>
              <div>
                <h3 className="font-medium mb-2">Status</h3>
                <p className="text-sm text-muted-foreground capitalize">
                  {roomWithDefaults.status}
                </p>
              </div>
            </div>
          </div>

          {/* Players List */}
          <div className="bg-muted/20 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Players</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {roomWithDefaults.players.map((player, index) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    player.userId === currentPlayer?.userId
                      ? "bg-chain-primary/20 border border-chain-primary"
                      : "bg-muted/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-chain-primary flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{player.name}</p>
                      {player.isBot && (
                        <p className="text-xs text-muted-foreground">AI Bot</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        player.isConnected ? "bg-green-500" : "bg-red-500"
                      }`}
                    ></div>
                    <span className="text-xs text-muted-foreground">
                      {player.isConnected ? "Online" : "Offline"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Game Controls */}
          {roomWithDefaults.status === "waiting" &&
            currentPlayer?.userId === roomWithDefaults.hostId && (
              <div className="text-center">
                <button
                  onClick={startGame}
                  disabled={roomWithDefaults.players.length < 2 || isLoading}
                  className="bg-primary text-primary-foreground px-8 py-3 rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? "Starting..." : "Start Game"}
                </button>
                {roomWithDefaults.players.length < 2 && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Need at least 2 players to start
                  </p>
                )}
              </div>
            )}

          {roomWithDefaults.status === "playing" && (
            <div className="text-center">
              <p className="text-lg font-medium text-chain-primary">
                Game in progress! Redirecting to game...
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main lobby screen
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Online Multiplayer</h1>
          <p className="text-muted-foreground">
            Play Chain Reaction with friends from anywhere in the world!
          </p>
        </div>

        {/* Connection Status */}
        <div className="flex justify-center mb-8">
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              isConnected
                ? "bg-green-500/20 text-green-500"
                : "bg-red-500/20 text-red-500"
            }`}
          >
            <div
              className={`w-3 h-3 rounded-full ${
                isConnected ? "bg-green-500" : "bg-red-500"
              }`}
            ></div>
            <span className="text-sm font-medium">
              {isConnected ? "Connected to server" : "Disconnected from server"}
            </span>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-500 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-4">
          <button
            onClick={() => createRoom()}
            disabled={!isConnected || isLoading}
            className="w-full bg-primary text-primary-foreground py-4 rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-lg font-medium"
          >
            {isLoading ? "Creating Room..." : "Create New Room"}
          </button>

          <div className="text-center text-muted-foreground">or</div>

          <div className="space-y-3">
            <button
              onClick={() => setShowJoinForm(!showJoinForm)}
              disabled={!isConnected}
              className="w-full bg-secondary text-secondary-foreground py-4 rounded-lg hover:bg-secondary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-lg font-medium"
            >
              Join Existing Room
            </button>

            {showJoinForm && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Enter room code (e.g., ABC123)"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="w-full p-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-chain-primary"
                  maxLength={6}
                />
                <button
                  onClick={() => joinRoom(roomCode)}
                  disabled={!isConnected || isLoading || roomCode.length !== 6}
                  className="w-full bg-chain-secondary text-white py-3 rounded-lg hover:bg-chain-secondary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? "Joining..." : "Join Room"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Features List */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-chain-primary/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <span className="text-chain-primary text-xl">🌐</span>
            </div>
            <h3 className="font-semibold mb-2">Real-time Play</h3>
            <p className="text-sm text-muted-foreground">
              Play with friends in real-time with instant synchronization
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-chain-primary/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <span className="text-chain-primary text-xl">🤖</span>
            </div>
            <h3 className="font-semibold mb-2">AI Backup</h3>
            <p className="text-sm text-muted-foreground">
              Disconnected players are replaced with smart AI bots
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-chain-primary/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <span className="text-chain-primary text-xl">🔒</span>
            </div>
            <h3 className="font-semibold mb-2">Secure Rooms</h3>
            <p className="text-sm text-muted-foreground">
              Private rooms with unique codes for secure gameplay
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnlineGameLobby;
