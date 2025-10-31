"use client";

import React, { useState, useEffect } from "react";
import { useOnlineGameState } from "../../hooks/useOnlineGameState";
import { ControlPanel } from "./ControlPanel";
import { GameBoard } from "./GameBoard";
import { StatusPanel } from "./StatusPanel";
import { FireworksAnimation } from "./FireworksAnimation";
import { SoundManagerProvider, useSoundManager } from "./SoundManager";
import { GAME_CONFIG } from "../../constants/game";
import { GameControls, GameStatus } from "../../types/game";
import { useRouter } from "next/navigation";

const GameContent: React.FC = () => {
  const router = useRouter();
  const {
    currentRoom,
    currentPlayer,
    gameState,
    isLoading,
    error,
    isConnected,
    makeMove,
    leaveRoom,
  } = useOnlineGameState();

  // Track if fireworks should be shown (persist until new game)
  const [showFireworks, setShowFireworks] = useState(false);

  // Sound manager
  const soundManager = useSoundManager();

  // Do not redirect away; show loading while room hydrates

  // Handle square click
  const handleSquareClick = (i: number, j: number) => {
    if (!gameState || gameState.gameOver) return;

    // Check if it's the current player's turn
    const currentPlayerIndex = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer?.playerIndex !== currentPlayerIndex) {
      return; // Not this player's turn
    }

    soundManager.playClick(); // Play click sound when cell is clicked
    makeMove(i, j);
  };

  // Effect to show fireworks when there's a winner
  useEffect(() => {
    if (gameState && gameState.gameOver && gameState.winner !== null) {
      setShowFireworks(true);
    }
  }, [gameState]);

  // Handle leaving game
  const handleLeaveGame = () => {
    leaveRoom();
    router.push("/lobby");
  };

  if (!currentRoom || !gameState) {
    return (
      <div className="min-h-screen bg-background p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground mx-auto mb-4"></div>
          <p className="text-foreground">Loading game...</p>
        </div>
      </div>
    );
  }

  // Prepare control props
  const controls: GameControls = {
    canUndo: false, // Disable undo in online mode for now
    onUndo: () => {}, // No-op
    onRestart: () => {}, // Disable restart in online mode
    onAddPlayer: () => {}, // No-op
    onRemovePlayer: () => {}, // No-op
    canAddPlayer: false,
    canRemovePlayer: false,
  };

  // Prepare status props
  const status: GameStatus = {
    isGameOver: gameState.gameOver,
    winner: gameState.winner,
    currentPlayer: gameState.players[gameState.currentPlayerIndex],
    players: gameState.players.map((playerId: number) => {
      const roomPlayer = currentRoom.players.find(
        (p) => p.playerIndex === playerId
      );
      return {
        id: playerId,
        color: GAME_CONFIG.playerColors[playerId],
        name: roomPlayer?.name || `Player ${playerId + 1}`,
      };
    }),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background relative overflow-hidden p-4">
      {/* Connection Status */}
      <div className="absolute top-4 right-4 z-20">
        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
            isConnected
              ? "bg-green-500/20 text-green-500"
              : "bg-red-500/20 text-red-500"
          }`}
        >
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected ? "bg-green-500" : "bg-red-500"
            }`}
          ></div>
          <span>{isConnected ? "Connected" : "Disconnected"}</span>
        </div>
      </div>

      {/* Room Info */}
      <div className="absolute top-4 left-4 z-20">
        <div className="bg-muted/80 backdrop-blur-sm rounded-lg px-3 py-2 text-sm">
          <span className="text-muted-foreground">Room: </span>
          <span className="font-mono font-bold">{currentRoom.roomCode}</span>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="absolute top-16 left-4 right-4 z-20 bg-red-500/20 border border-red-500 text-red-500 p-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Fireworks Animation - persists until new game */}
      {showFireworks && gameState && gameState.winner !== null && (
        <FireworksAnimation
          isActive={true}
          winnerColor={GAME_CONFIG.playerColors[gameState.winner]}
          duration={0} // 0 means infinite duration
        />
      )}

      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, rgba(255,255,255,0.1) 0%, transparent 50%),
                           radial-gradient(circle at 75% 75%, rgba(255,255,255,0.1) 0%, transparent 50%),
                           radial-gradient(circle at 50% 50%, rgba(255,255,255,0.05) 0%, transparent 50%)`,
            backgroundSize: "400px 400px, 600px 600px, 800px 800px",
          }}
        ></div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-chain-primary/5 rounded-full blur-xl animate-float"></div>
      <div
        className="absolute top-40 right-20 w-32 h-32 bg-chain-secondary/5 rounded-full blur-xl animate-float"
        style={{ animationDelay: "1s" }}
      ></div>
      <div
        className="absolute bottom-40 left-20 w-24 h-24 bg-chain-accent/5 rounded-full blur-xl animate-float"
        style={{ animationDelay: "2s" }}
      ></div>
      <div
        className="absolute bottom-20 right-10 w-16 h-16 bg-chain-warning/5 rounded-full blur-xl animate-float"
        style={{ animationDelay: "0.5s" }}
      ></div>

      <div className="max-w-8xl mx-auto relative z-10 flex flex-col xl:flex-row gap-4 lg:gap-6">
        {/* Control Panel - Left Side */}
        <div className="w-full xl:w-80 flex-shrink-0 order-2 xl:order-1">
          <div className="space-y-4">
            <ControlPanel
              controls={controls}
              status={status}
              numPlayers={currentRoom.players.length}
            />

            {/* Online-specific controls */}
            <div className="bg-muted/20 rounded-lg p-4">
              <h3 className="font-semibold mb-3">Online Game</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Room Code:</span>
                  <span className="font-mono font-bold">
                    {currentRoom.roomCode}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Players:</span>
                  <span>
                    {currentRoom.players.length}/{currentRoom.maxPlayers}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Your Turn:</span>
                  <span
                    className={
                      currentPlayer?.playerIndex ===
                      gameState.players[gameState.currentPlayerIndex]
                        ? "text-green-500"
                        : "text-muted-foreground"
                    }
                  >
                    {currentPlayer?.playerIndex ===
                    gameState.players[gameState.currentPlayerIndex]
                      ? "Yes"
                      : "No"}
                  </span>
                </div>
              </div>

              <button
                onClick={handleLeaveGame}
                className="w-full mt-4 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition-colors"
              >
                Leave Game
              </button>
            </div>
          </div>
        </div>

        {/* Main Game Area - Center */}
        <div className="flex-1 min-w-0 order-1 xl:order-2">
          {/* Game Title */}
          <div className="text-center mb-4 lg:mb-6">
            <h1 className="text-2xl lg:text-3xl font-bold mb-2 bg-gradient-to-r from-foreground via-chain-secondary to-chain-accent bg-clip-text text-transparent">
              Chain Reaction - Online
            </h1>
            <p className="text-muted-foreground">
              {currentPlayer?.name}&apos;s Game
            </p>
          </div>

          {/* Game Board */}
          <GameBoard
            gameState={gameState}
            onSquareClick={handleSquareClick}
            gameEngine={null} // No local engine in online mode
          />
        </div>

        {/* Status Panel - Right Side */}
        <div className="w-full xl:w-80 flex-shrink-0 order-3 xl:order-3">
          <StatusPanel status={status} />
        </div>
      </div>
    </div>
  );
};

export const OnlineMultiplayerGame: React.FC = () => {
  return (
    <SoundManagerProvider>
      <GameContent />
    </SoundManagerProvider>
  );
};
