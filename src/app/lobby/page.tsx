"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Header from "@/components/Header";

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

      {/* Header */}
      <Header />

      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="space-y-16">
          {/* Welcome Section */}
          <div className="text-center space-y-6">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
                <span className="bg-gradient-to-r from-foreground via-chain-secondary to-chain-accent bg-clip-text text-transparent">
                  Game Lobby
                </span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Welcome back,{" "}
                <span className="font-semibold text-foreground">
                  {session.user?.name}
                </span>
                ! Ready for some epic chain reaction battles?
              </p>
            </div>
          </div>

          {/* Local Multiplayer Section */}
          <div className="max-w-4xl mx-auto mb-8">
            <div className="card p-6 bg-gradient-to-r from-chain-primary/10 to-chain-secondary/10 border border-chain-primary/20">
              <div className="text-center">
                <h2 className="text-2xl font-bold mb-2">🎮 Local Multiplayer</h2>
                <p className="text-muted-foreground mb-4">
                  Play Chain Reaction with friends on the same screen
                </p>
                <button
                  onClick={() => router.push("/local")}
                  className="btn-primary text-lg px-8 py-3"
                >
                  🎯 Start Local Game
                </button>
                <div className="mt-3 text-sm text-muted-foreground">
                  <p>• 2-4 players on one screen</p>
                  <p>• Customizable game settings</p>
                  <p>• Full multiplayer experience</p>
                </div>
              </div>
            </div>
          </div>

          {/* Test Game Section */}
          <div className="max-w-4xl mx-auto mb-8">
            <div className="card p-6 bg-gradient-to-r from-chain-accent/10 to-chain-warning/10 border border-chain-accent/20">
              <div className="text-center">
                <h2 className="text-2xl font-bold mb-2">
                  🧪 Test the Game Engine
                </h2>
                <p className="text-muted-foreground mb-4">
                  Try out the Chain Reaction game with dummy players to test all
                  features
                </p>
                <button
                  onClick={() => router.push("/game")}
                  className="btn-secondary text-lg px-8 py-3"
                >
                  🎮 Start Test Game
                </button>
                <div className="mt-3 text-sm text-muted-foreground">
                  <p>• 2 AI players (Player 1 & Player 2)</p>
                  <p>• Full game engine with chain reactions</p>
                  <p>• Interactive board with animations</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <div className="card p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group cursor-pointer">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-r from-chain-primary/20 to-chain-primary/10 flex items-center justify-center group-hover:from-chain-primary/30 group-hover:to-chain-primary/20 transition-all duration-300">
                <svg
                  className="w-7 h-7 text-chain-primary"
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
              <h3 className="text-lg font-semibold mb-2">Create Room</h3>
              <p className="text-sm text-muted-foreground">
                Start a new game and invite friends
              </p>
            </div>

            <div className="card p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group cursor-pointer">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-r from-chain-secondary/20 to-chain-secondary/10 flex items-center justify-center group-hover:from-chain-secondary/30 group-hover:to-chain-secondary/20 transition-all duration-300">
                <svg
                  className="w-7 h-7 text-chain-secondary"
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
              <h3 className="text-lg font-semibold mb-2">Join Room</h3>
              <p className="text-sm text-muted-foreground">
                Enter a room code to join
              </p>
            </div>

            <div className="card p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group cursor-pointer">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-r from-chain-accent/20 to-chain-accent/10 flex items-center justify-center group-hover:from-chain-accent/30 group-hover:to-chain-accent/20 transition-all duration-300">
                <svg
                  className="w-7 h-7 text-chain-accent"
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
              <h3 className="text-lg font-semibold mb-2">Statistics</h3>
              <p className="text-sm text-muted-foreground">
                View your game history
              </p>
            </div>

            <div className="card p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group cursor-pointer">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-r from-chain-warning/20 to-chain-warning/10 flex items-center justify-center group-hover:from-chain-warning/30 group-hover:to-chain-warning/20 transition-all duration-300">
                <svg
                  className="w-7 h-7 text-chain-warning"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">Settings</h3>
              <p className="text-sm text-muted-foreground">
                Customize your experience
              </p>
            </div>
          </div>

          {/* Active Rooms Section */}
          <div className="max-w-4xl mx-auto">
            <div className="card p-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-2">
                  🎮 Active Game Rooms
                </h2>
                <p className="text-muted-foreground">
                  Join ongoing games or create your own
                </p>
              </div>

              <div className="grid gap-4 mb-8">
                {/* Sample room cards */}
                <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg border border-white/10 hover:bg-secondary/50 transition-colors duration-200">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-chain-primary to-chain-secondary flex items-center justify-center text-white font-bold">
                      CR
                    </div>
                    <div>
                      <h3 className="font-semibold">Chain Reaction Pro</h3>
                      <p className="text-sm text-muted-foreground">
                        3/4 players • 2 minutes ago
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="flex -space-x-2">
                      <div className="w-6 h-6 rounded-full bg-chain-primary border-2 border-background"></div>
                      <div className="w-6 h-6 rounded-full bg-chain-secondary border-2 border-background"></div>
                      <div className="w-6 h-6 rounded-full bg-chain-accent border-2 border-background"></div>
                    </div>
                    <button className="btn-primary text-sm px-4 py-2">
                      Join
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg border border-white/10 hover:bg-secondary/50 transition-colors duration-200">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-chain-warning to-chain-success flex items-center justify-center text-white font-bold">
                      EX
                    </div>
                    <div>
                      <h3 className="font-semibold">Explosion Masters</h3>
                      <p className="text-sm text-muted-foreground">
                        2/4 players • 5 minutes ago
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="flex -space-x-2">
                      <div className="w-6 h-6 rounded-full bg-chain-warning border-2 border-background"></div>
                      <div className="w-6 h-6 rounded-full bg-chain-success border-2 border-background"></div>
                    </div>
                    <button className="btn-primary text-sm px-4 py-2">
                      Join
                    </button>
                  </div>
                </div>
              </div>

              <div className="text-center space-y-4">
                <button className="btn-primary">Create New Room</button>
                <div className="text-muted-foreground text-sm">or</div>
                <div className="space-y-2">
                  <button
                    onClick={() => router.push("/game")}
                    className="btn-secondary w-full"
                  >
                    🎮 Test Game (2 Players)
                  </button>
                  <p className="text-xs text-muted-foreground">
                    Play with dummy players to test the game engine
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Coming Soon Features */}
          <div className="max-w-4xl mx-auto">
            <div className="card p-8">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold mb-2">🚧 Coming Soon</h2>
                <p className="text-muted-foreground">
                  We&apos;re working hard to bring you the best multiplayer
                  experience!
                </p>
              </div>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground text-lg">
                    Game Features
                  </h3>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-chain-primary rounded-full"></div>
                      <span>Real-time multiplayer gameplay</span>
                    </li>
                    <li className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-chain-secondary rounded-full"></div>
                      <span>Voice chat integration</span>
                    </li>
                    <li className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-chain-accent rounded-full"></div>
                      <span>Custom game settings</span>
                    </li>
                    <li className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-chain-warning rounded-full"></div>
                      <span>Spectator mode</span>
                    </li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground text-lg">
                    Player Features
                  </h3>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-chain-success rounded-full"></div>
                      <span>Player statistics & leaderboards</span>
                    </li>
                    <li className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-chain-info rounded-full"></div>
                      <span>Friend system & invitations</span>
                    </li>
                    <li className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-chain-danger rounded-full"></div>
                      <span>Tournament mode</span>
                    </li>
                    <li className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-chain-primary rounded-full"></div>
                      <span>Replay system</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
