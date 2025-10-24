"use client";

import { useState, useEffect } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";

export default function Home() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { data: session, status } = useSession();

  useEffect(() => {
    // Check for saved theme preference or default to system preference
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const shouldUseDark = savedTheme === "dark" || (!savedTheme && prefersDark);

    setIsDarkMode(shouldUseDark);

    // Force update the theme immediately
    if (shouldUseDark) {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-theme", "light");
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);

    if (newTheme) {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
    }
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const getRandomColor = () => {
    const colors = ["red", "blue", "green", "yellow", "purple", "white"];
    return colors[Math.floor(Math.random() * colors.length)];
  };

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
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="h-8 w-8 rounded-full bg-gradient-to-r from-foreground to-chain-secondary animate-pulse-chain shadow-lg"></div>
              <div className="absolute inset-0 h-8 w-8 rounded-full bg-gradient-to-r from-foreground to-chain-secondary opacity-30 animate-ping"></div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold bg-gradient-to-r from-foreground via-chain-secondary to-chain-accent bg-clip-text text-transparent">
                Chain Reaction Online
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                Play with friends in real time — free and fun!
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={toggleTheme}
              className="btn-secondary flex items-center space-x-2"
              aria-label="Toggle theme"
            >
              {isDarkMode ? (
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
              )}
              <span>{isDarkMode ? "Light" : "Dark"}</span>
            </button>

            {status === "loading" ? (
              <div className="btn-secondary">Loading...</div>
            ) : session ? (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">
                  Welcome, {session.user?.name}!
                </span>
                <Link href="/lobby" className="btn-primary">
                  Go to Lobby
                </Link>
                <button onClick={() => signOut()} className="btn-secondary">
                  Sign Out
                </button>
              </div>
            ) : (
              <button onClick={() => signIn()} className="btn-primary">
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16 relative z-10">
        <div className="text-center space-y-8">
          {/* Hero Title */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-foreground via-chain-secondary to-chain-accent bg-clip-text text-transparent">
                Play Chain Reaction with Friends — Online!
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
              Multiplayer version of the classic chain explosion board game.
              Create cascading reactions, dominate the board, and outsmart your
              opponents in this intense real-time strategy game.
            </p>
          </div>

          {/* Game Preview */}
          <div className="relative mx-auto max-w-4xl">
            <div className="card p-8 bg-gradient-to-br from-card to-card/50 animate-float">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-chain-primary/20 via-chain-secondary/20 to-chain-accent/20 rounded-xl blur-xl animate-glow"></div>
                <div className="relative bg-black rounded-xl p-6 mx-auto max-w-lg border border-white/10 shadow-2xl">
                  <div className="grid grid-cols-6 gap-0">
                    {Array.from({ length: 48 }, (_, i) => {
                      const row = Math.floor(i / 6);
                      const col = i % 6;

                      // Create a sparser game pattern with empty cells
                      const getCellContent = (row: number, col: number) => {
                        // Row 1: Fewer balls, some empty
                        if (row === 0) {
                          if (col === 0) return { count: 1, color: "red" };
                          if (col === 1) return { count: 0, color: "empty" };
                          if (col === 2) return { count: 1, color: "yellow" };
                          if (col === 3) return { count: 0, color: "empty" };
                          if (col === 4) return { count: 1, color: "white" };
                          if (col === 5) return { count: 0, color: "empty" };
                        }
                        // Row 2: Some clusters, some empty
                        if (row === 1) {
                          if (col === 0) return { count: 2, color: "red" };
                          if (col === 1) return { count: 0, color: "empty" };
                          if (col === 2) return { count: 1, color: "white" };
                          if (col === 3) return { count: 0, color: "empty" };
                          if (col === 4) return { count: 1, color: "pink" };
                          if (col === 5) return { count: 0, color: "empty" };
                        }
                        // Row 3: More clusters, fewer balls
                        if (row === 2) {
                          if (col === 0) return { count: 0, color: "empty" };
                          if (col === 1) return { count: 2, color: "white" };
                          if (col === 2) return { count: 0, color: "empty" };
                          if (col === 3)
                            return { count: 1, color: "lightblue" };
                          if (col === 4) return { count: 0, color: "empty" };
                          if (col === 5) return { count: 1, color: "green" };
                        }
                        // Row 4: Larger clusters, more empty
                        if (row === 3) {
                          if (col === 0) return { count: 0, color: "empty" };
                          if (col === 1) return { count: 1, color: "white" };
                          if (col === 2) return { count: 0, color: "empty" };
                          if (col === 3) return { count: 1, color: "pink" };
                          if (col === 4) return { count: 0, color: "empty" };
                          if (col === 5) return { count: 1, color: "yellow" };
                        }
                        // Row 5: Mixed with more empty cells
                        if (row === 4) {
                          if (col === 0)
                            return { count: 1, color: "lightblue" };
                          if (col === 1) return { count: 0, color: "empty" };
                          if (col === 2) return { count: 1, color: "green" };
                          if (col === 3) return { count: 0, color: "empty" };
                          if (col === 4) return { count: 1, color: "orange" };
                          if (col === 5) return { count: 0, color: "empty" };
                        }
                        // Row 6: Fewer clusters
                        if (row === 5) {
                          if (col === 0) return { count: 0, color: "empty" };
                          if (col === 1)
                            return { count: 2, color: "lightblue" };
                          if (col === 2) return { count: 0, color: "empty" };
                          if (col === 3) return { count: 1, color: "yellow" };
                          if (col === 4) return { count: 0, color: "empty" };
                          if (col === 5) return { count: 1, color: "red" };
                        }
                        // Row 7: More empty cells
                        if (row === 6) {
                          if (col === 0)
                            return { count: 1, color: "lightblue" };
                          if (col === 1) return { count: 0, color: "empty" };
                          if (col === 2) return { count: 1, color: "green" };
                          if (col === 3) return { count: 0, color: "empty" };
                          if (col === 4) return { count: 1, color: "orange" };
                          if (col === 5) return { count: 0, color: "empty" };
                        }
                        // Row 8: Final row with mostly empty cells
                        if (row === 7) {
                          if (col === 0) return { count: 0, color: "empty" };
                          if (col === 1)
                            return { count: 3, color: "lightblue" };
                          if (col === 2) return { count: 0, color: "empty" };
                          if (col === 3) return { count: 1, color: "yellow" };
                          if (col === 4) return { count: 0, color: "empty" };
                          if (col === 5) return { count: 1, color: "red" };
                        }

                        return { count: 0, color: "empty" };
                      };

                      const cell = getCellContent(row, col);

                      return (
                        <div
                          key={i}
                          className="aspect-square bg-black border border-green-500 flex items-center justify-center relative"
                        >
                          {cell.count > 0 && (
                            <div className="relative w-full h-full flex items-center justify-center">
                              {Array.from(
                                { length: cell.count },
                                (_, orbIndex) => {
                                  // Calculate position for clustering effect
                                  const getBallPosition = (
                                    index: number,
                                    total: number
                                  ) => {
                                    if (total === 1) return { x: 0, y: 0 };
                                    if (total === 2) {
                                      return index === 0
                                        ? { x: -3, y: 0 }
                                        : { x: 3, y: 0 };
                                    }
                                    if (total === 3) {
                                      const positions = [
                                        { x: 0, y: -3 },
                                        { x: -3, y: 2 },
                                        { x: 3, y: 2 },
                                      ];
                                      return positions[index];
                                    }
                                    if (total === 4) {
                                      const positions = [
                                        { x: -2, y: -2 },
                                        { x: 2, y: -2 },
                                        { x: -2, y: 2 },
                                        { x: 2, y: 2 },
                                      ];
                                      return positions[index];
                                    }
                                    return { x: 0, y: 0 };
                                  };

                                  const position = getBallPosition(
                                    orbIndex,
                                    cell.count
                                  );

                                  return (
                                    <div
                                      key={orbIndex}
                                      className={`absolute w-4 h-4 rounded-full ${
                                        cell.color === "red"
                                          ? "bg-red-500"
                                          : cell.color === "orange"
                                          ? "bg-orange-500"
                                          : cell.color === "yellow"
                                          ? "bg-yellow-500"
                                          : cell.color === "green"
                                          ? "bg-green-500"
                                          : cell.color === "lightblue"
                                          ? "bg-blue-500"
                                          : cell.color === "pink"
                                          ? "bg-purple-500"
                                          : cell.color === "white"
                                          ? "bg-gray-300"
                                          : "bg-gray-500"
                                      }`}
                                      style={{
                                        transform: `translate(${position.x}px, ${position.y}px)`,
                                        boxShadow:
                                          "0 1px 2px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.2)",
                                      }}
                                    />
                                  );
                                }
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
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
              <p className="text-sm text-muted-foreground mt-6 text-center font-medium">
                🎮 Real-time multiplayer Chain Reaction gameplay
              </p>
            </div>
          </div>
          {/* Game Features Section */}
          <div id="features" className="mt-16">
            <h2 className="text-3xl font-bold text-center mb-12">
              Game Features
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="card p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-chain-primary/10 flex items-center justify-center group-hover:bg-chain-primary/20 transition-colors duration-300">
                  <svg
                    className="w-6 h-6 text-chain-primary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">🎧 Voice Chat</h3>
                <p className="text-muted-foreground">
                  Talk to your friends while you play with integrated voice
                  chat.
                </p>
              </div>

              <div className="card p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-chain-secondary/10 flex items-center justify-center group-hover:bg-chain-secondary/20 transition-colors duration-300">
                  <svg
                    className="w-6 h-6 text-chain-secondary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  🌐 Online Multiplayer
                </h3>
                <p className="text-muted-foreground">
                  Create or join rooms easily with up to 8 players in real time.
                </p>
              </div>

              <div className="card p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-chain-accent/10 flex items-center justify-center group-hover:bg-chain-accent/20 transition-colors duration-300">
                  <svg
                    className="w-6 h-6 text-chain-accent"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">🔐 Google Login</h3>
                <p className="text-muted-foreground">
                  Quick sign-in with Google for seamless access.
                </p>
              </div>

              <div className="card p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-chain-warning/10 flex items-center justify-center group-hover:bg-chain-warning/20 transition-colors duration-300">
                  <svg
                    className="w-6 h-6 text-chain-warning"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  ⚡ Real-Time Gameplay
                </h3>
                <p className="text-muted-foreground">
                  Built with Socket.IO for instant, lag-free multiplayer action.
                </p>
              </div>

              <div className="card p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-chain-success/10 flex items-center justify-center group-hover:bg-chain-success/20 transition-colors duration-300">
                  <svg
                    className="w-6 h-6 text-chain-success"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">💾 Free Forever</h3>
                <p className="text-muted-foreground">
                  Hosted on Vercel + MongoDB Atlas - completely free to play.
                </p>
              </div>

              <div className="card p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-chain-info/10 flex items-center justify-center group-hover:bg-chain-info/20 transition-colors duration-300">
                  <svg
                    className="w-6 h-6 text-chain-info"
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
                <h3 className="text-xl font-semibold mb-2">
                  🕹️ Strategic Gameplay
                </h3>
                <p className="text-muted-foreground">
                  Plan your moves carefully and anticipate your opponent&apos;s
                  strategy.
                </p>
              </div>
            </div>
          </div>

          {/* Authentication Section */}
          {!session && (
            <div id="auth" className="mt-16">
              <div className="max-w-2xl mx-auto text-center">
                <div className="card p-8">
                  <h2 className="text-3xl font-bold mb-4">
                    Sign in to play with friends
                  </h2>
                  <p className="text-muted-foreground mb-8">
                    Join thousands of players in epic chain reaction battles.
                    Sign in with Google to get started.
                  </p>
                  <div className="flex justify-center">
                    <button
                      onClick={() => signIn("google")}
                      className="btn-primary flex items-center justify-center space-x-2"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                          fill="currentColor"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="currentColor"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="currentColor"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="currentColor"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      <span>Sign in with Google</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stats Section */}
          {/* <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-chain-primary">10K+</div>
              <div className="text-muted-foreground">Active Players</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-chain-secondary">
                50K+
              </div>
              <div className="text-muted-foreground">Games Played</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-chain-accent">99%</div>
              <div className="text-muted-foreground">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-chain-info">4.9★</div>
              <div className="text-muted-foreground">Rating</div>
            </div>
          </div> */}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-muted/30 mt-16 relative z-10">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2">
              <div className="h-6 w-6 rounded-full bg-gradient-to-r from-foreground to-chain-secondary"></div>
              <span className="font-semibold">
                © 2025 Chain Reaction Online
              </span>
            </div>
            <div className="flex space-x-6 text-sm text-muted-foreground">
              <a
                href="https://github.com/yourusername/chainreaction"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
              >
                GitHub
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                Contact
              </a>
            </div>
          </div>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            Made with ❤️ using Next.js, Socket.IO, and MongoDB
          </div>
        </div>
      </footer>
    </div>
  );
}
