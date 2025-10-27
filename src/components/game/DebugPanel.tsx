"use client";

import React, { useState, useEffect } from "react";
import { GameState } from "./ChainReactionEngine";

interface DebugPanelProps {
  gameState: GameState;
  isVisible: boolean;
  onToggle: () => void;
}

interface DebugLog {
  timestamp: string;
  action: string;
  details: string;
  gameState: Partial<GameState>;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({
  gameState,
  isVisible,
  onToggle,
}) => {
  const [debugLogs, setDebugLogs] = useState<DebugLog[]>([]);
  const [showLogs, setShowLogs] = useState(false);

  // Add debug log when game state changes
  useEffect(() => {
    const newLog: DebugLog = {
      timestamp: new Date().toLocaleTimeString(),
      action: "Game State Update",
      details: `Move ${gameState.moveCount}, Player ${
        gameState.players[gameState.currentPlayerIndex]
      }`,
      gameState: {
        moveCount: gameState.moveCount,
        currentPlayerIndex: gameState.currentPlayerIndex,
        gameOver: gameState.gameOver,
        winner: gameState.winner,
        players: [...gameState.players],
      },
    };

    setDebugLogs((prev) => [newLog, ...prev.slice(0, 49)]); // Keep last 50 logs
  }, [
    gameState.moveCount,
    gameState.currentPlayerIndex,
    gameState.gameOver,
    gameState.winner,
  ]);

  if (!isVisible) {
    return (
      <button
        onClick={onToggle}
        className="fixed top-4 right-4 z-50 bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition-colors"
      >
        Debug
      </button>
    );
  }

  // Count cells per player
  const playerCellCounts: { [key: number]: number } = {};
  const playerOrbCounts: { [key: number]: number } = {};

  for (let i = 0; i < gameState.rows; i++) {
    for (let j = 0; j < gameState.cols; j++) {
      const cell = gameState.board[i][j];
      if (cell.owner !== null) {
        playerCellCounts[cell.owner] = (playerCellCounts[cell.owner] || 0) + 1;
        playerOrbCounts[cell.owner] =
          (playerOrbCounts[cell.owner] || 0) + cell.orbs;
      }
    }
  }

  // Calculate critical mass for current position
  const getCriticalMass = (i: number, j: number): number => {
    if (i === 0 || i === gameState.rows - 1) {
      if (j === 0 || j === gameState.cols - 1) return 2; // Corner
      return 3; // Edge
    }
    if (j === 0 || j === gameState.cols - 1) return 3; // Edge
    return 4; // Inner
  };

  return (
    <div className="fixed top-4 right-4 z-50 bg-black/95 text-white p-4 rounded-lg max-w-md text-xs border border-gray-600">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-bold text-sm">🔍 Debug Panel</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="text-blue-400 hover:text-blue-300 text-xs"
          >
            {showLogs ? "Hide" : "Show"} Logs
          </button>
          <button
            onClick={onToggle}
            className="text-red-400 hover:text-red-300"
          >
            ✕
          </button>
        </div>
      </div>

      {showLogs && (
        <div className="mb-4 max-h-32 overflow-y-auto bg-gray-800 p-2 rounded text-xs">
          <div className="font-semibold mb-1">Recent Actions:</div>
          {debugLogs.slice(0, 10).map((log, index) => (
            <div key={index} className="text-gray-300 text-xs">
              <span className="text-gray-500">[{log.timestamp}]</span>{" "}
              {log.details}
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        {/* Game Status */}
        <div className="bg-gray-800 p-2 rounded">
          <div className="font-semibold mb-1">Game Status</div>
          <div className="grid grid-cols-2 gap-1 text-xs">
            <div>
              Move:{" "}
              <span className="text-yellow-400">{gameState.moveCount}</span>
            </div>
            <div>
              Turn:{" "}
              <span className="text-blue-400">
                P{gameState.players[gameState.currentPlayerIndex]}
              </span>
            </div>
            <div>
              Over:{" "}
              <span
                className={
                  gameState.gameOver ? "text-red-400" : "text-green-400"
                }
              >
                {gameState.gameOver ? "Yes" : "No"}
              </span>
            </div>
            <div>
              Winner:{" "}
              <span className="text-purple-400">
                {gameState.winner !== null ? `P${gameState.winner}` : "None"}
              </span>
            </div>
          </div>
        </div>

        {/* Players */}
        <div className="bg-gray-800 p-2 rounded">
          <div className="font-semibold mb-1">
            Players [{gameState.players.length}/{gameState.originalPlayerCount}]
          </div>
          <div className="space-y-1">
            {gameState.players.map((playerId, index) => (
              <div key={playerId} className="flex justify-between text-xs">
                <span
                  className={
                    index === gameState.currentPlayerIndex
                      ? "text-yellow-400 font-bold"
                      : ""
                  }
                >
                  P{playerId}
                </span>
                <span>
                  {playerCellCounts[playerId] || 0} cells,{" "}
                  {playerOrbCounts[playerId] || 0} orbs
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Board Preview */}
        <div className="bg-gray-800 p-2 rounded">
          <div className="font-semibold mb-1">Board Preview (3x5)</div>
          <div className="space-y-1">
            {gameState.board.slice(0, 3).map((row, i) => (
              <div key={i} className="flex gap-1">
                {row.slice(0, 5).map((cell, j) => (
                  <div
                    key={j}
                    className="w-4 h-4 text-xs flex items-center justify-center rounded"
                    style={{
                      backgroundColor:
                        cell.owner !== null
                          ? `hsl(${cell.owner * 90}, 70%, 50%)`
                          : "#333",
                      color: cell.owner !== null ? "white" : "#666",
                    }}
                    title={`(${i},${j}) P${cell.owner || "?"} ${
                      cell.orbs
                    }orbs CM:${getCriticalMass(i, j)}`}
                  >
                    {cell.orbs > 0 ? cell.orbs : ""}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gray-800 p-2 rounded">
          <div className="font-semibold mb-1">Quick Actions</div>
          <div className="flex gap-1">
            <button
              onClick={() => {
                console.log("Current Game State:", gameState);
                console.log("Player Cell Counts:", playerCellCounts);
                console.log("Player Orb Counts:", playerOrbCounts);
              }}
              className="bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded text-xs"
            >
              Log State
            </button>
            <button
              onClick={() => setDebugLogs([])}
              className="bg-red-600 hover:bg-red-700 px-2 py-1 rounded text-xs"
            >
              Clear Logs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
