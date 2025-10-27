"use client";

import React from "react";
import { GameControls, GameStatus } from "../../types/game";
import { GAME_CONFIG } from "../../constants/game";
import { useSoundManager } from "./SoundManager";

interface ControlPanelProps {
  controls: GameControls;
  status: GameStatus;
  numPlayers: number;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  controls,
  status,
  numPlayers,
}) => {
  const soundManager = useSoundManager();
  return (
    <div className="w-full lg:w-80 flex-shrink-0">
      <div className="bg-card/50 backdrop-blur-sm rounded-xl border border-white/10 p-4 lg:p-6 sticky top-4 lg:top-6">
        <h2 className="text-lg lg:text-xl font-bold text-foreground mb-4 lg:mb-6 text-center">
          Game Controls
        </h2>

        {/* Player Count Section */}
        <div className="mb-4 lg:mb-6">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">
            Players
          </h3>
          <div className="flex items-center justify-between">
            <button
              onClick={controls.onRemovePlayer}
              disabled={!controls.canRemovePlayer}
              className="w-10 h-10 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-bold transition-all duration-200 hover:scale-105"
            >
              -
            </button>
            <div className="flex items-center gap-3 px-4 py-2 bg-card/30 rounded-lg border border-white/5">
              <span className="text-foreground font-semibold">
                {status.players.length}
              </span>
              <div className="flex items-center gap-1">
                {status.players.map((player) => (
                  <div
                    key={player.id}
                    className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                      player.id === status.currentPlayer
                        ? "border-foreground animate-pulse-chain scale-110"
                        : "border-border"
                    }`}
                    style={{ backgroundColor: player.color }}
                  />
                ))}
              </div>
            </div>
            <button
              onClick={controls.onAddPlayer}
              disabled={!controls.canAddPlayer}
              className="w-10 h-10 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-bold transition-all duration-200 hover:scale-105"
            >
              +
            </button>
          </div>
        </div>

        {/* Game Actions Section */}
        <div className="space-y-2 lg:space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">
            Actions
          </h3>
          {controls.canUndo && (
            <button
              onClick={controls.onUndo}
              className="w-full flex items-center justify-center gap-2 px-3 lg:px-4 py-2.5 lg:py-3 bg-chain-warning text-white hover:bg-chain-warning/90 transition-all duration-200 hover:scale-105 rounded-lg font-medium text-sm lg:text-base"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                />
              </svg>
              Undo Move
            </button>
          )}
          <button
            onClick={controls.onRestart}
            className="w-full flex items-center justify-center gap-2 px-3 lg:px-4 py-2.5 lg:py-3 bg-chain-danger text-white hover:bg-chain-danger/90 transition-all duration-200 hover:scale-105 rounded-lg font-medium text-sm lg:text-base"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Restart Game
          </button>

          {/* Sound Control */}
          <button
            onClick={soundManager.toggleMute}
            className="w-full flex items-center justify-center gap-2 px-3 lg:px-4 py-2.5 lg:py-3 bg-chain-info text-white hover:bg-chain-info/90 transition-all duration-200 hover:scale-105 rounded-lg font-medium text-sm lg:text-base"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {soundManager.isMuted ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                />
              )}
            </svg>
            {soundManager.isMuted ? "Unmute" : "Mute"} Sound
          </button>
        </div>

        {/* Game Status */}
        <div className="mt-6 pt-6 border-t border-white/10">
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
      </div>
    </div>
  );
};
