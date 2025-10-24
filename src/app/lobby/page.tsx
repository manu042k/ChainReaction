"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Lobby() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/");
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background relative overflow-hidden">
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

      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="text-center space-y-12">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-foreground via-chain-secondary to-chain-accent bg-clip-text text-transparent">
                Welcome to the Lobby
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Hello{" "}
              <span className="font-semibold text-foreground">
                {session.user?.name}
              </span>
              ! Get ready for epic chain reaction battles with friends.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="card p-8 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-chain-primary/10 flex items-center justify-center group-hover:bg-chain-primary/20 transition-colors duration-300">
                <svg
                  className="w-8 h-8 text-chain-primary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Create Room</h3>
              <p className="text-muted-foreground">
                Start a new game and invite friends to join your chain reaction
                battle.
              </p>
            </div>

            <div className="card p-8 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-chain-secondary/10 flex items-center justify-center group-hover:bg-chain-secondary/20 transition-colors duration-300">
                <svg
                  className="w-8 h-8 text-chain-secondary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Join Room</h3>
              <p className="text-muted-foreground">
                Enter a room code to join an existing game with other players.
              </p>
            </div>

            <div className="card p-8 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-chain-accent/10 flex items-center justify-center group-hover:bg-chain-accent/20 transition-colors duration-300">
                <svg
                  className="w-8 h-8 text-chain-accent"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Statistics</h3>
              <p className="text-muted-foreground">
                View your game history, wins, and performance metrics.
              </p>
            </div>
          </div>

          <div className="card p-8 max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold mb-2">🚧 Coming Soon</h2>
              <p className="text-muted-foreground">
                We&apos;re working hard to bring you the best multiplayer
                experience!
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-semibold text-foreground">Game Features</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-chain-primary rounded-full"></div>
                    <span>Create or join game rooms</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-chain-secondary rounded-full"></div>
                    <span>Real-time multiplayer gameplay</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-chain-accent rounded-full"></div>
                    <span>Voice chat integration</span>
                  </li>
                </ul>
              </div>
              <div className="space-y-3">
                <h3 className="font-semibold text-foreground">
                  Player Features
                </h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-chain-warning rounded-full"></div>
                    <span>Player statistics & leaderboards</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-chain-success rounded-full"></div>
                    <span>Custom game settings</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-chain-info rounded-full"></div>
                    <span>Spectator mode</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
