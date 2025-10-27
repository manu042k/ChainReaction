"use client";

import React from "react";
import { Square } from "./Square";
import { GameState, Cell, ChainReactionEngine } from "./ChainReactionEngine";
import { GAME_CONFIG } from "../../constants/game";
import { SquareValue } from "../../types/game";

interface GameBoardProps {
  gameState: GameState;
  onSquareClick: (i: number, j: number) => void;
  gameEngine: ChainReactionEngine | null;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  onSquareClick,
  gameEngine,
}) => {
  const cellToSquareValue = (cell: Cell): SquareValue | null => {
    if (cell.owner === null || cell.orbs === 0) return null;
    return {
      player: cell.owner,
      color: GAME_CONFIG.playerColors[cell.owner],
      state: cell.orbs,
    };
  };

  const getMaxAtoms = (i: number, j: number): number => {
    if (!gameEngine) return 3;
    return gameEngine.getCriticalMass(i, j);
  };

  const renderSquare = (i: number, j: number) => {
    const cell = gameState.board[i][j];
    const squareValue = cellToSquareValue(cell);
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];

    return (
      <Square
        key={`${i}-${j}`}
        id={`${i}_${j}`}
        value={squareValue}
        max={getMaxAtoms(i, j)}
        onClick={() => onSquareClick(i, j)}
        currentPlayer={currentPlayer}
        hints={false}
        canClick={!gameState.gameOver}
        isLive={false}
        mainPlayer={0}
      />
    );
  };

  return (
    <div className="flex justify-center mb-6">
      <div className="card p-8 bg-gradient-to-br from-card to-card/50">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-chain-primary/20 via-chain-secondary/20 to-chain-accent/20 rounded-xl blur-xl animate-glow"></div>
          {!gameState.gameOver && (
            <div
              className="absolute inset-0 rounded-xl blur-xl"
              style={{
                background: `radial-gradient(circle at center, ${
                  GAME_CONFIG.playerColors[
                    gameState.players[gameState.currentPlayerIndex]
                  ]
                }20 0%, transparent 70%)`,
              }}
            />
          )}
          <div
            className="relative bg-black rounded-xl p-6 border shadow-2xl transition-all duration-500"
            style={{
              borderColor: gameState.gameOver
                ? "rgba(255, 255, 255, 0.1)"
                : `${
                    GAME_CONFIG.playerColors[
                      gameState.players[gameState.currentPlayerIndex]
                    ]
                  }60`,
              boxShadow: gameState.gameOver
                ? "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
                : `0 25px 50px -12px ${
                    GAME_CONFIG.playerColors[
                      gameState.players[gameState.currentPlayerIndex]
                    ]
                  }50, 0 0 0 2px ${
                    GAME_CONFIG.playerColors[
                      gameState.players[gameState.currentPlayerIndex]
                    ]
                  }30`,
            }}
          >
            <div
              className="grid gap-0"
              style={{
                gridTemplateColumns: `repeat(${gameState.cols}, 1fr)`,
                gridTemplateRows: `repeat(${gameState.rows}, 1fr)`,
              }}
            >
              {gameState.board.map((row, i) =>
                row.map((_, j) => renderSquare(i, j))
              )}
            </div>
            <div className="absolute top-2 right-2 flex space-x-1">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <div
                className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"
                style={{ animationDelay: "0.2s" }}
              ></div>
              <div
                className="w-2 h-2 bg-green-500 rounded-full animate-pulse"
                style={{ animationDelay: "0.4s" }}
              ></div>
            </div>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-6 text-center font-medium">
          🎮 Chain Reaction Game Board
        </p>
      </div>
    </div>
  );
};
