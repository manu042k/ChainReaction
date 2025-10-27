"use client";

import React from "react";
import { GameStatus } from "../../types/game";
import { GAME_CONFIG } from "../../constants/game";

interface StatusPanelProps {
  status: GameStatus;
}

export const StatusPanel: React.FC<StatusPanelProps> = ({ status }) => {
  return (
    <div className="w-full lg:w-80 flex-shrink-0">
      <div className="bg-card/50 backdrop-blur-sm rounded-xl border border-white/10 p-4 lg:p-6 sticky top-4 lg:top-6">
        <h2 className="text-lg lg:text-xl font-bold text-foreground mb-4 lg:mb-6 text-center">
          Game Status
        </h2>

        {/* Current Turn / Winner Status */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">
            Status
          </h3>
          <div className="text-center">
            <div className="text-lg font-semibold text-foreground mb-1">
              {!status.isGameOver ? (
                <>
                  <span className="text-muted-foreground">Current Turn:</span>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <div
                      className="w-6 h-6 rounded-full border-2 border-foreground"
                      style={{
                        backgroundColor:
                          status.players.find(
                            (p) => p.id === status.currentPlayer
                          )?.color ||
                          GAME_CONFIG.playerColors[status.currentPlayer],
                      }}
                    />
                    <span className="text-foreground">
                      {status.players.find((p) => p.id === status.currentPlayer)
                        ?.name || GAME_CONFIG.playerNames[status.currentPlayer]}
                    </span>
                  </div>
                </>
              ) : status.winner !== null ? (
                <>
                  <span className="text-chain-success">Winner!</span>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <div
                      className="w-6 h-6 rounded-full border-2 border-foreground"
                      style={{
                        backgroundColor:
                          status.players.find((p) => p.id === status.winner)
                            ?.color || GAME_CONFIG.playerColors[status.winner],
                      }}
                    />
                    <span className="text-foreground">
                      {status.players.find((p) => p.id === status.winner)
                        ?.name || GAME_CONFIG.playerNames[status.winner]}
                    </span>
                  </div>
                </>
              ) : (
                <span className="text-muted-foreground">Draw!</span>
              )}
            </div>
          </div>
        </div>

        {/* Players List */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">
            Players ({status.players.length})
          </h3>
          <div className="space-y-2">
            {status.players.map((player) => (
              <div
                key={player.id}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg border transition-all duration-200 ${
                  player.id === status.currentPlayer && !status.isGameOver
                    ? "bg-chain-accent/20 border-chain-accent/50 animate-pulse-chain"
                    : "bg-card/30 border-white/5"
                }`}
              >
                <div
                  className="w-4 h-4 rounded-full border-2 border-foreground"
                  style={{ backgroundColor: player.color }}
                />
                <span className="text-foreground font-medium">
                  {player.name}
                </span>
                {player.id === status.currentPlayer && !status.isGameOver && (
                  <div className="ml-auto">
                    <div className="w-2 h-2 bg-chain-accent rounded-full animate-pulse"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Game Statistics */}
        <div className="pt-4 border-t border-white/10">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">
            Game Info
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Players:</span>
              <span className="text-foreground">{status.players.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status:</span>
              <span className="text-foreground">
                {status.isGameOver ? "Game Over" : "In Progress"}
              </span>
            </div>
            {status.isGameOver && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Result:</span>
                <span className="text-foreground">
                  {status.winner !== null ? "Winner!" : "Draw"}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
