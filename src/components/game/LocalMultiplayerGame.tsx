"use client";

import React, { useState, useEffect } from "react";
import { useGameState } from "../../hooks/useGameState";
import { usePlayerManagement } from "../../hooks/usePlayerManagement";
import { ControlPanel } from "./ControlPanel";
import { GameBoard } from "./GameBoard";
import { StatusPanel } from "./StatusPanel";
import { FireworksAnimation } from "./FireworksAnimation";
import { SoundManagerProvider, useSoundManager } from "./SoundManager";
import { GAME_CONFIG } from "../../constants/game";
import { GameControls, GameStatus } from "../../types/game";

const GameContent: React.FC = () => {
  // Game configuration
  const boardX = GAME_CONFIG.defaultBoardSize.cols;
  const boardY = GAME_CONFIG.defaultBoardSize.rows;

  // Track if fireworks should be shown (persist until new game)
  const [showFireworks, setShowFireworks] = useState(false);

  // Sound manager
  const soundManager = useSoundManager();

  // Custom hooks for game logic
  const { numPlayers, addPlayer, removePlayer, canAddPlayer, canRemovePlayer } =
    usePlayerManagement();
  const {
    gameEngine,
    gameState,
    canUndo,
    initializeGame,
    initializeGameWithPlayers,
    makeMove,
    undoMove,
    addPlayerToGame,
    removePlayerFromGame,
  } = useGameState(boardX, boardY, numPlayers);

  // Handle square click
  const handleSquareClick = (i: number, j: number) => {
    soundManager.playClick(); // Play click sound when cell is clicked
    makeMove(i, j);
  };

  // Restart game
  const restartGame = () => {
    setShowFireworks(false); // Hide fireworks when starting new game
    initializeGameWithPlayers(numPlayers);
  };

  // Effect to show fireworks when there's a winner
  useEffect(() => {
    if (gameState && gameState.gameOver && gameState.winner !== null) {
      setShowFireworks(true);
    }
  }, [gameState]);

  // Set up sound callback for the game engine
  useEffect(() => {
    if (gameEngine) {
      gameEngine.setSoundCallback({
        playExplosion: soundManager.playExplosion,
        playChainReaction: soundManager.playChainReaction,
        playWin: soundManager.playWin,
      });
    }
  }, [gameEngine, soundManager]);

  if (!gameState) {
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
    canUndo,
    onUndo: undoMove,
    onRestart: restartGame,
    onAddPlayer: () => {
      addPlayer(); // Update the UI state
      addPlayerToGame(); // Add player to the game engine
    },
    onRemovePlayer: () => {
      removePlayer(); // Update the UI state
      removePlayerFromGame(); // Remove player from the game engine
    },
    canAddPlayer,
    canRemovePlayer,
  };

  // Prepare status props
  const status: GameStatus = {
    isGameOver: gameState.gameOver,
    winner: gameState.winner,
    currentPlayer: gameState.players[gameState.currentPlayerIndex],
    players: gameState.players.map((playerId) => ({
      id: playerId,
      color: GAME_CONFIG.playerColors[playerId],
      name: GAME_CONFIG.playerNames[playerId],
    })),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background relative overflow-hidden p-4">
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
          <ControlPanel
            controls={controls}
            status={status}
            numPlayers={numPlayers}
          />
        </div>

        {/* Main Game Area - Center */}
        <div className="flex-1 min-w-0 order-1 xl:order-2">
          {/* Game Title */}
          <div className="text-center mb-4 lg:mb-6">
            <h1 className="text-2xl lg:text-3xl font-bold mb-2 bg-gradient-to-r from-foreground via-chain-secondary to-chain-accent bg-clip-text text-transparent">
              Chain Reaction
            </h1>
          </div>

          {/* Game Board */}
          <GameBoard
            gameState={gameState}
            onSquareClick={handleSquareClick}
            gameEngine={gameEngine}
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

export const LocalMultiplayerGame: React.FC = () => {
  return (
    <SoundManagerProvider>
      <GameContent />
    </SoundManagerProvider>
  );
};
