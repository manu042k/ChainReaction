"use client";

import { useState, useEffect, useRef } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";

export default function Header() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { data: session, status } = useSession();
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const setTheme = (theme: "light" | "dark") => {
    const isDark = theme === "dark";
    setIsDarkMode(isDark);

    if (isDark) {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/95 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80">
      <div className="w-full flex h-16 items-center justify-between">
        {/* Left Section - Branding */}
        <div className="flex items-center space-x-3 pl-4">
          <div className="relative">
            <div className="h-8 w-8 rounded-full bg-gradient-to-r from-foreground to-chain-secondary animate-pulse-chain shadow-lg"></div>
            <div className="absolute inset-0 h-8 w-8 rounded-full bg-gradient-to-r from-foreground to-chain-secondary opacity-30 animate-ping"></div>
          </div>
          <div className="flex flex-col">
            <span className="text-lg lg:text-xl font-bold bg-gradient-to-r from-foreground via-chain-secondary to-chain-accent bg-clip-text text-transparent">
              Chain Reaction Online
            </span>
            <span className="hidden sm:block text-xs text-muted-foreground font-medium">
              Play with friends in real time — free and fun!
            </span>
          </div>
        </div>

        {/* Right Section - Controls and User */}
        <div className="flex items-center space-x-3 pr-4">
          {/* Theme Toggle - Single Toggle Button */}
          <button
            onClick={() => setTheme(isDarkMode ? "light" : "dark")}
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-secondary/30 hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
            aria-label={`Switch to ${isDarkMode ? "light" : "dark"} mode`}
          >
            <div className="relative w-5 h-5">
              {/* Sun Icon */}
              <svg
                className={`absolute inset-0 w-5 h-5 transition-all duration-300 ${
                  isDarkMode
                    ? "opacity-0 rotate-90 scale-0"
                    : "opacity-100 rotate-0 scale-100"
                }`}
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
              {/* Moon Icon */}
              <svg
                className={`absolute inset-0 w-5 h-5 transition-all duration-300 ${
                  isDarkMode
                    ? "opacity-100 rotate-0 scale-100"
                    : "opacity-0 -rotate-90 scale-0"
                }`}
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
            </div>
          </button>

          {/* User Section */}
          {status === "loading" ? (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-secondary animate-pulse"></div>
              <div className="w-20 h-4 bg-secondary animate-pulse rounded"></div>
            </div>
          ) : session ? (
            <div className="flex items-center space-x-3">
              {/* Lobby Button - Always visible */}
              <Link
                href="/lobby"
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-chain-primary to-chain-secondary rounded-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-chain-secondary focus:ring-offset-2 focus:ring-offset-background"
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
                <span className="hidden sm:inline">Lobby</span>
              </Link>

              {/* User Avatar with Dropdown - Rightmost position */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center space-x-2 p-1 rounded-full hover:bg-secondary/20 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
                >
                  <div className="relative">
                    {session.user?.image ? (
                      <Image
                        src={session.user.image}
                        alt={session.user.name || "User"}
                        width={36}
                        height={36}
                        className="rounded-full border-2 border-white/20 shadow-lg"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-gradient-to-r from-chain-primary to-chain-secondary flex items-center justify-center text-white font-semibold text-sm border-2 border-white/20 shadow-lg">
                        {session.user?.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                    )}
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-chain-success rounded-full border-2 border-background"></div>
                  </div>
                  <svg
                    className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${
                      isDropdownOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 dropdown-dynamic bg-card border border-border rounded-lg shadow-xl z-50 animate-in slide-in-from-top-2 duration-200">
                    <div className="p-3 border-b border-border">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          {session.user?.image ? (
                            <Image
                              src={session.user.image}
                              alt={session.user.name || "User"}
                              width={40}
                              height={40}
                              className="rounded-full border-2 border-white/20"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-chain-primary to-chain-secondary flex items-center justify-center text-white font-semibold border-2 border-white/20">
                              {session.user?.name?.charAt(0).toUpperCase() ||
                                "U"}
                            </div>
                          )}
                          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-chain-success rounded-full border-2 border-background"></div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground user-info">
                            {session.user?.name}
                          </p>
                          <p className="text-xs text-muted-foreground user-email">
                            {session.user?.email}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="p-1">
                      <button
                        onClick={() => {
                          setIsDropdownOpen(false);
                          signOut();
                        }}
                        className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-foreground hover:bg-secondary/50 rounded-md transition-colors duration-200"
                      >
                        <svg
                          className="w-4 h-4 text-muted-foreground"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                          />
                        </svg>
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <button
              onClick={() => signIn()}
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-chain-primary to-chain-secondary rounded-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-chain-secondary focus:ring-offset-2 focus:ring-offset-background"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                />
              </svg>
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
