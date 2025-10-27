"use client";

import React, { useEffect, useState } from "react";

interface FireworksAnimationProps {
  isActive: boolean;
  winnerColor?: string;
  duration?: number;
}

export const FireworksAnimation: React.FC<FireworksAnimationProps> = ({
  isActive,
  winnerColor = "#3b82f6",
  duration = 3000,
}) => {
  const [showFireworks, setShowFireworks] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (isActive) {
      setShowFireworks(true);
      // If duration is 0, keep fireworks indefinitely
      if (duration > 0) {
        const timer = setTimeout(() => {
          setShowFireworks(false);
        }, duration);
        return () => clearTimeout(timer);
      }
    } else {
      // Hide fireworks when not active
      setShowFireworks(false);
    }
  }, [isActive, duration]);

  if (!showFireworks) return null;

  return (
    <>
      <div
        className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
        data-testid="fireworks-container"
      >
        {/* Multiple firework bursts - responsive count */}
        {Array.from({ length: isMobile ? 6 : 12 }, (_, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              left: `${20 + Math.random() * 60}%`,
              top: `${20 + Math.random() * 60}%`,
              animationDelay: `${i * 200}ms`,
            }}
          >
            <div className="relative w-1 h-1 animate-firework-burst">
              {/* Main burst */}
              <div
                className="absolute w-2 h-2 rounded-full animate-firework-main"
                style={{
                  backgroundColor: winnerColor,
                  boxShadow: `0 0 20px ${winnerColor}`,
                }}
              />
              {/* Explosion particles - responsive count */}
              {Array.from({ length: isMobile ? 8 : 12 }, (_, j) => (
                <div
                  key={j}
                  className="absolute w-1 h-1 rounded-full animate-firework-particle"
                  style={{
                    backgroundColor: winnerColor,
                    transform: `rotate(${j * 30}deg) translateY(-60px)`,
                    animationDelay: `${j * 50}ms`,
                  }}
                />
              ))}
              {/* Secondary particles - responsive count */}
              {Array.from({ length: isMobile ? 6 : 8 }, (_, k) => (
                <div
                  key={`secondary-${k}`}
                  className="absolute w-0.5 h-0.5 rounded-full animate-firework-particle-secondary"
                  style={{
                    backgroundColor: winnerColor,
                    transform: `rotate(${k * 45 + 15}deg) translateY(-40px)`,
                    animationDelay: `${k * 80 + 200}ms`,
                  }}
                />
              ))}
            </div>
          </div>
        ))}

        {/* Confetti effect - responsive count */}
        {Array.from({ length: isMobile ? 25 : 50 }, (_, i) => (
          <div
            key={`confetti-${i}`}
            className="absolute w-1.5 h-1.5 animate-confetti-fall"
            style={{
              left: `${Math.random() * 100}%`,
              backgroundColor: [
                winnerColor,
                "#ef4444",
                "#10b981",
                "#f59e0b",
                "#8b5cf6",
                "#ec4899",
              ][Math.floor(Math.random() * 6)],
              animationDelay: `${Math.random() * 2000}ms`,
              animationDuration: `${2000 + Math.random() * 2000}ms`,
            }}
          />
        ))}

        {/* Screen flash effect */}
        <div className="absolute inset-0 bg-gradient-radial from-white/30 via-transparent to-transparent animate-screen-flash" />
      </div>

      <style jsx global>{`
        @keyframes firework-burst {
          0% {
            transform: scale(0);
            opacity: 1;
          }
          50% {
            transform: scale(1);
            opacity: 1;
          }
          100% {
            transform: scale(1.2);
            opacity: 0;
          }
        }

        @keyframes firework-main {
          0% {
            transform: scale(0);
            opacity: 1;
          }
          50% {
            transform: scale(1.5);
            opacity: 0.8;
          }
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }

        @keyframes firework-particle {
          0% {
            transform: rotate(var(--rotation, 0deg)) translateY(0);
            opacity: 1;
          }
          100% {
            transform: rotate(var(--rotation, 0deg)) translateY(-80px);
            opacity: 0;
          }
        }

        @keyframes firework-particle-secondary {
          0% {
            transform: rotate(var(--rotation, 0deg)) translateY(0);
            opacity: 1;
          }
          100% {
            transform: rotate(var(--rotation, 0deg)) translateY(-50px);
            opacity: 0;
          }
        }

        @keyframes confetti-fall {
          0% {
            transform: translateY(-100vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }

        @keyframes screen-flash {
          0% {
            opacity: 0;
          }
          50% {
            opacity: 1;
          }
          100% {
            opacity: 0;
          }
        }

        .animate-firework-burst {
          animation: firework-burst 1.5s ease-out infinite;
        }

        .animate-firework-main {
          animation: firework-main 0.6s ease-out infinite;
        }

        .animate-firework-particle {
          animation: firework-particle 1.2s ease-out infinite;
        }

        .animate-firework-particle-secondary {
          animation: firework-particle-secondary 1s ease-out infinite;
        }

        .animate-confetti-fall {
          animation: confetti-fall 3s linear infinite;
        }

        .animate-screen-flash {
          animation: screen-flash 0.3s ease-out infinite;
          animation-duration: 3s;
        }

        /* Mobile optimizations */
        @media (max-width: 768px) {
          .animate-firework-burst {
            animation-duration: 1.2s;
          }

          .animate-firework-main {
            animation-duration: 0.5s;
          }

          .animate-firework-particle {
            animation-duration: 1s;
          }

          .animate-firework-particle-secondary {
            animation-duration: 0.8s;
          }

          .animate-confetti-fall {
            animation-duration: 2.5s;
          }
        }

        /* Reduce motion for accessibility */
        @media (prefers-reduced-motion: reduce) {
          .animate-firework-burst,
          .animate-firework-main,
          .animate-firework-particle,
          .animate-firework-particle-secondary,
          .animate-confetti-fall,
          .animate-screen-flash {
            animation: none;
          }
        }
      `}</style>
    </>
  );
};
