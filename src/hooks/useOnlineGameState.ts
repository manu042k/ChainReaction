import { useState, useEffect, useCallback } from "react";
import { useSocket } from "./useSocket";
import { GameRoom, OnlinePlayer, GameState } from "../types/online";
import { useSession } from "next-auth/react";

export const useOnlineGameState = () => {
  const { data: session } = useSession();
  const { socket, isConnected, emit, on, off } = useSocket();

  const [currentRoom, setCurrentRoom] = useState<GameRoom | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<OnlinePlayer | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Helper to ensure userId is always a string
  const getUserId = (user: { id?: string; email?: string | null }): string => {
    return user.id || user.email || "";
  };

  // Create a new room
  const createRoom = useCallback(
    async (
      maxPlayers: number = 4,
      boardSize: { rows: number; cols: number } = { rows: 9, cols: 6 }
    ) => {
      if (!session?.user) {
        setError("You must be logged in to create a room");
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/rooms", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: getUserId(session.user),
            userName: session.user.name || "Player",
            maxPlayers,
            boardSize,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error("Room creation error:", errorData);
          throw new Error(errorData.error || "Failed to create room");
        }

        const { room } = await response.json();
        setCurrentRoom(room);
        setCurrentPlayer(room.players[0]);

        // Join the socket room as the creator so we receive future updates
        if (socket) {
          emit("JOIN_ROOM", {
            roomCode: room.roomCode,
            userId: getUserId(session.user),
            userName: session.user.name || "Player",
            player: room.players[0],
          });
        }
        return room;
      } catch (err) {
        console.error("Room creation failed:", err);
        setError(err instanceof Error ? err.message : "Failed to create room");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [session, socket, emit]
  );

  // Join an existing room
  const joinRoom = useCallback(
    async (roomCode: string) => {
      if (!session?.user) {
        setError("You must be logged in to join a room");
        return false;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/rooms/${roomCode}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: getUserId(session.user),
            userName: session.user.name || "Player",
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to join room");
        }

        const { room } = await response.json();
        setCurrentRoom(room);

        const player = room.players.find(
          (p: OnlinePlayer) =>
            p.userId === getUserId(session.user)
        );
        setCurrentPlayer(player || null);

        // Join socket room
        if (socket) {
          emit("JOIN_ROOM", {
            roomCode,
            userId: getUserId(session.user),
            userName: session.user.name || "Player",
            // Provide the full player so server can broadcast accurate data
            player: player as OnlinePlayer,
          });
        }

        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to join room");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [session, socket, emit]
  );

  // Hydrate room on pages loaded directly with ?room=ROOMCODE
  useEffect(() => {
    const hydrate = async () => {
      if (currentRoom || !session?.user) return;
      try {
        const params = new URLSearchParams(window.location.search);
        const roomCode = params.get("room");
        if (!roomCode) return;

        const res = await fetch(`/api/rooms?roomCode=${roomCode}`);
        if (!res.ok) return;
        const { room } = await res.json();

        setCurrentRoom(room);
        const player = room.players.find(
          (p: OnlinePlayer) => p.userId === getUserId(session.user)
        );
        setCurrentPlayer(player || null);

        if (socket) {
          emit("JOIN_ROOM", {
            roomCode,
            userId: getUserId(session.user),
            userName: session.user.name || "Player",
            player: player || undefined,
          });
        }
      } catch (e) {
        // ignore
      }
    };
    hydrate();
  }, [currentRoom, session, socket, emit]);

  // Leave current room
  const leaveRoom = useCallback(async () => {
    if (!currentRoom || !session?.user) return;

    try {
      await fetch(
        `/api/rooms/${currentRoom.roomCode}?userId=${getUserId(session.user)}`,
        {
          method: "DELETE",
        }
      );

      // Leave socket room
      if (socket) {
        emit("LEAVE_ROOM", {
          roomCode: currentRoom.roomCode,
          userId: getUserId(session.user),
        });
      }

      setCurrentRoom(null);
      setCurrentPlayer(null);
      setGameState(null);
    } catch (err) {
      console.error("Error leaving room:", err);
    }
  }, [currentRoom, session, socket, emit]);

  // Start the game
  const startGame = useCallback(() => {
    if (!currentRoom || !session?.user) return;

    if (socket) {
      emit("START_GAME", {
        roomCode: currentRoom.roomCode,
        userId: getUserId(session.user),
      });
    }
  }, [currentRoom, session, socket, emit]);

  // Make a move
  const makeMove = useCallback(
    (i: number, j: number) => {
      if (!currentRoom || !session?.user || !gameState) return;

      if (socket) {
        emit("MAKE_MOVE", {
          roomCode: currentRoom.roomCode,
          userId: getUserId(session.user),
          i,
          j,
        });
      }
    },
    [currentRoom, session, gameState, socket, emit]
  );

  // Set up socket event listeners
  useEffect(() => {
    if (!socket) return;

    const handleRoomJoined = (data: {
      room: GameRoom;
      player: OnlinePlayer;
    }) => {
      setCurrentRoom(data.room);
      setCurrentPlayer(data.player);
      setError(null);
    };

    const handleRoomLeft = (data: { roomCode: string; playerId: string }) => {
      setCurrentRoom((prevRoom) => {
        setCurrentPlayer((prevPlayer) => {
          if (data.playerId === prevPlayer?.userId) {
            setCurrentRoom(null);
            setCurrentPlayer(null);
            setGameState(null);
          }
          return prevPlayer;
        });
        return prevRoom;
      });
    };

    const handleGameStarted = (data: {
      roomCode: string;
      gameState: GameState;
    }) => {
      setCurrentRoom((prevRoom) => {
        if (data.roomCode === prevRoom?.roomCode) {
          return prevRoom
            ? { ...prevRoom, status: "playing" }
            : prevRoom;
        }
        return prevRoom;
      });
      // Update gameState separately to avoid setState inside setState
      setGameState((prevState) => {
        // Only update if it's for the current room (this will be handled by the socket event)
        return data.gameState;
      });
    };

    const handleGameStateUpdated = (data: {
      roomCode: string;
      gameState: GameState;
    }) => {
      setCurrentRoom((prevRoom) => {
        if (data.roomCode === prevRoom?.roomCode) {
          setGameState(data.gameState);
        }
        return prevRoom;
      });
    };

    const handlePlayerConnected = (data: {
      roomCode: string;
      player: OnlinePlayer;
    }) => {
      setCurrentRoom((prev) => {
        if (!prev || data.roomCode !== prev.roomCode) return prev;

        const existingPlayerIndex = prev.players.findIndex(
          (p) => p.userId === data.player.userId
        );

        if (existingPlayerIndex >= 0) {
          // Update existing player
          const updatedPlayers = [...prev.players];
          updatedPlayers[existingPlayerIndex] = data.player;
          return {
            ...prev,
            players: updatedPlayers,
          };
        } else {
          // Add new player
          return {
            ...prev,
            players: [...prev.players, data.player],
          };
        }
      });
    };

    const handlePlayerDisconnected = (data: {
      roomCode: string;
      playerId: string;
    }) => {
      setCurrentRoom((prev) => {
        if (!prev || data.roomCode !== prev.roomCode) return prev;

        return {
          ...prev,
          players: prev.players.map((p) =>
            p.userId === data.playerId ? { ...p, isConnected: false } : p
          ),
        };
      });
    };

    const handlePlayerReplacedWithBot = (data: {
      roomCode: string;
      playerId: string;
      botPlayer: OnlinePlayer;
    }) => {
      setCurrentRoom((prev) => {
        if (!prev || data.roomCode !== prev.roomCode) return prev;

        return {
          ...prev,
          players: prev.players.map((p) =>
            p.userId === data.playerId ? data.botPlayer : p
          ),
        };
      });
    };

    const handleError = (data: { message: string; code?: string }) => {
      setError(data.message);
    };

    // Register event listeners
    on("ROOM_JOINED", handleRoomJoined);
    on("ROOM_LEFT", handleRoomLeft);
    on("GAME_STARTED", handleGameStarted);
    on("GAME_STATE_UPDATED", handleGameStateUpdated);
    on("PLAYER_CONNECTED", handlePlayerConnected);
    on("PLAYER_DISCONNECTED", handlePlayerDisconnected);
    on("PLAYER_REPLACED_WITH_BOT", handlePlayerReplacedWithBot);
    on("ERROR", handleError);

    // Cleanup
    return () => {
      off("ROOM_JOINED", handleRoomJoined);
      off("ROOM_LEFT", handleRoomLeft);
      off("GAME_STARTED", handleGameStarted);
      off("GAME_STATE_UPDATED", handleGameStateUpdated);
      off("PLAYER_CONNECTED", handlePlayerConnected);
      off("PLAYER_DISCONNECTED", handlePlayerDisconnected);
      off("PLAYER_REPLACED_WITH_BOT", handlePlayerReplacedWithBot);
      off("ERROR", handleError);
    };
  }, [socket, on, off]);

  // Ensure we join the socket room whenever connected and room is known (handles late socket connect/reconnect)
  useEffect(() => {
    if (!isConnected || !socket || !currentRoom || !currentPlayer || !session?.user) {
      return;
    }

    emit("JOIN_ROOM", {
      roomCode: currentRoom.roomCode,
      userId: getUserId(session.user),
      userName: session.user.name || "Player",
      player: currentPlayer,
    });
  }, [isConnected, socket, currentRoom, currentPlayer, session, emit]);

  return {
    currentRoom,
    currentPlayer,
    gameState,
    isLoading,
    error,
    isConnected,
    createRoom,
    joinRoom,
    leaveRoom,
    startGame,
    makeMove,
  };
};
