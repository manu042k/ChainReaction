"use client";

import React from "react";

interface SquareProps {
  value: {
    player: number;
    color: string;
    state: number;
  } | null;
  max: number;
  onClick: () => void;
  currentPlayer: number;
  hints: boolean;
  canClick: boolean;
  isLive: boolean;
  mainPlayer: number;
  id: string;
}

export const Square: React.FC<SquareProps> = ({
  value,
  max,
  onClick,
  currentPlayer,
  hints,
  canClick,
  isLive,
  mainPlayer,
  id,
}) => {
  const playerColors = ["#00A8CD", "#CD00C5", "#B0CD00", "#CD0000"];

  const getSquareContent = () => {
    if (!value) {
      // Empty square - show hint if it's the current player's turn
      if (hints && canClick && (!isLive || currentPlayer === mainPlayer)) {
        return (
          <div
            className="w-2 h-2 rounded-full border border-white/50 animate-pulse"
            style={{
              backgroundColor: playerColors[currentPlayer],
              opacity: 0.3,
            }}
          />
        );
      }
      return null;
    }

    // Square with atoms - larger positioning for bigger grid
    const getBallPosition = (index: number, total: number) => {
      if (total === 1) return { x: 0, y: 0 };
      if (total === 2) {
        return index === 0 ? { x: -6, y: 0 } : { x: 6, y: 0 };
      }
      if (total === 3) {
        const positions = [
          { x: 0, y: -6 },
          { x: -6, y: 4 },
          { x: 6, y: 4 },
        ];
        return positions[index];
      }
      if (total === 4) {
        const positions = [
          { x: -4, y: -4 },
          { x: 4, y: -4 },
          { x: -4, y: 4 },
          { x: 4, y: 4 },
        ];
        return positions[index];
      }
      return { x: 0, y: 0 };
    };

    return (
      <div className="relative w-full h-full flex items-center justify-center">
        {Array.from({ length: value.state }, (_, i) => {
          const position = getBallPosition(i, value.state);
          return (
            <div
              key={i}
              className="absolute w-6 h-6 rounded-full border border-white/30"
              style={{
                backgroundColor: value.color,
                transform: `translate(${position.x}px, ${position.y}px)`,
                boxShadow:
                  "0 2px 4px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.2)",
              }}
            />
          );
        })}
      </div>
    );
  };

  const isClickable = canClick && (!isLive || currentPlayer === mainPlayer);

  return (
    <div
      id={id}
      className={`w-16 h-16 bg-black border border-green-500 flex items-center justify-center relative transition-all duration-200 ${
        isClickable
          ? "hover:border-chain-accent hover:scale-105 hover:shadow-lg hover:shadow-chain-accent/30 cursor-pointer"
          : "opacity-70 cursor-default"
      }`}
      onClick={isClickable ? onClick : undefined}
    >
      {getSquareContent()}

      {/* Explosion animation container */}
      <div className="absolute inset-0 pointer-events-none z-10 hidden">
        <div className="absolute top-1/2 left-0 w-2 h-2 bg-chain-warning rounded-full opacity-0 animate-ping"></div>
        <div className="absolute top-1/2 right-0 w-2 h-2 bg-chain-warning rounded-full opacity-0 animate-ping"></div>
        <div className="absolute top-0 left-1/2 w-2 h-2 bg-chain-warning rounded-full opacity-0 animate-ping"></div>
        <div className="absolute bottom-0 left-1/2 w-2 h-2 bg-chain-warning rounded-full opacity-0 animate-ping"></div>
      </div>
    </div>
  );
};
