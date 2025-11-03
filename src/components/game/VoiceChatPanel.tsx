"use client";

import React from "react";
import { useVoiceChat } from "../../hooks/useVoiceChat";
import { OnlinePlayer } from "../../types/online";

interface VoiceChatPanelProps {
  roomCode: string;
  currentUserId: string;
  players: OnlinePlayer[];
}

export const VoiceChatPanel: React.FC<VoiceChatPanelProps> = ({
  roomCode,
  currentUserId,
  players,
}) => {
  const {
    isJoined,
    isMuted,
    participants,
    error,
    hasPermission,
    joinVoiceChat,
    leaveVoiceChat,
    toggleMute,
    playAllAudio,
  } = useVoiceChat({
    roomCode,
    currentUserId,
    players,
    enabled: true,
  });

  const currentPlayer = players.find((p) => p.userId === currentUserId);

  return (
    <div className="bg-muted/20 rounded-lg p-4">
      <h3 className="font-semibold mb-3 flex items-center gap-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
          <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
          <line x1="12" y1="19" x2="12" y2="23"></line>
          <line x1="8" y1="23" x2="16" y2="23"></line>
        </svg>
        Voice Chat
      </h3>

      {error && (
        <div className="mb-3 p-2 bg-red-500/20 border border-red-500/50 rounded text-red-500 text-sm">
          {error}
        </div>
      )}

      {hasPermission === false && (
        <div className="mb-3 p-2 bg-yellow-500/20 border border-yellow-500/50 rounded text-yellow-600 text-sm">
          Microphone permission is required for voice chat. Please allow access in your browser settings.
        </div>
      )}

      {!isJoined ? (
        <button
          onClick={joinVoiceChat}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12l5 5l10 -10"></path>
          </svg>
          Join Voice Chat
        </button>
      ) : (
        <div className="space-y-3">
          {/* Mute/Unmute Button */}
          <button
            onClick={toggleMute}
            className={`w-full py-2 rounded-lg transition-colors flex items-center justify-center gap-2 ${
              isMuted
                ? "bg-red-500 hover:bg-red-600 text-white"
                : "bg-green-500 hover:bg-green-600 text-white"
            }`}
          >
            {isMuted ? (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                  <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path>
                  <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path>
                  <line x1="12" y1="19" x2="12" y2="23"></line>
                  <line x1="8" y1="23" x2="16" y2="23"></line>
                </svg>
                Muted
              </>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                  <line x1="12" y1="19" x2="12" y2="23"></line>
                  <line x1="8" y1="23" x2="16" y2="23"></line>
                </svg>
                Unmuted
              </>
            )}
          </button>

          {/* Participants List */}
          {participants.length > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground font-medium">
                  Participants ({participants.length + 1})
                </p>
                <button
                  onClick={playAllAudio}
                  className="text-xs bg-blue-500/20 hover:bg-blue-500/30 text-blue-500 px-2 py-1 rounded transition-colors"
                  title="Play audio if autoplay was blocked"
                >
                  🔊 Enable Audio
                </button>
              </div>
              <div className="space-y-1">
                {/* Current User */}
                {currentPlayer && (
                  <div className="flex items-center justify-between p-2 bg-muted/30 rounded text-sm">
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          !isMuted ? "bg-green-500 animate-pulse" : "bg-gray-400"
                        }`}
                      />
                      {currentPlayer.name}
                      <span className="text-muted-foreground">(You)</span>
                    </span>
                    {isMuted && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 text-red-500"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="1" y1="1" x2="23" y2="23"></line>
                        <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path>
                        <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path>
                        <line x1="12" y1="19" x2="12" y2="23"></line>
                        <line x1="8" y1="23" x2="16" y2="23"></line>
                      </svg>
                    )}
                  </div>
                )}

                {/* Other Participants */}
                {participants.map((participant) => {
                  const player = players.find((p) => p.userId === participant.userId);
                  return (
                    <div
                      key={participant.userId}
                      className="flex items-center justify-between p-2 bg-muted/30 rounded text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            participant.isConnected && !participant.isMuted
                              ? "bg-green-500"
                              : "bg-gray-400"
                          }`}
                        />
                        {participant.name || player?.name || "Unknown"}
                      </span>
                      {participant.isMuted && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 text-red-500"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <line x1="1" y1="1" x2="23" y2="23"></line>
                          <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path>
                          <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path>
                          <line x1="12" y1="19" x2="12" y2="23"></line>
                          <line x1="8" y1="23" x2="16" y2="23"></line>
                        </svg>
                      )}
                      {!participant.isConnected && (
                        <span className="text-xs text-muted-foreground">Connecting...</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Leave Button */}
          <button
            onClick={leaveVoiceChat}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Leave Voice Chat
          </button>
        </div>
      )}
    </div>
  );
};

