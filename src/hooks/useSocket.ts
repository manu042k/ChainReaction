import { useEffect, useState, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { SocketEvents } from "../types/online";

export const useSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // Initialize socket connection
    const socketInstance = io(
      process.env.NODE_ENV === "production"
        ? process.env.NEXT_PUBLIC_SOCKET_SERVER_URL
        : "http://localhost:3001",
      {
        autoConnect: true,
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 20000,
      }
    );

    socketRef.current = socketInstance;
    setSocket(socketInstance);

    // Connection event handlers
    socketInstance.on("connect", () => {
      setIsConnected(true);
      setError(null);
    });

    socketInstance.on("disconnect", (reason) => {
      setIsConnected(false);
      // Only set error if it's not a normal disconnect
      if (reason !== "io client disconnect") {
        setError("Disconnected from server");
      }
    });

    socketInstance.on("reconnect", (attemptNumber) => {
      setIsConnected(true);
      setError(null);
    });

    socketInstance.on("reconnect_attempt", (attemptNumber) => {});

    socketInstance.on("reconnect_error", (err) => {});

    socketInstance.on("reconnect_failed", () => {
      setError("Failed to reconnect to server");
    });

    socketInstance.on("connect_error", (err) => {
      // Don't set error immediately - let reconnection handle it
      if (!socketInstance.active) {
        setError(err.message);
      }
    });

    socketInstance.on("error", (err) => {
      setError(err.message || "Socket error");
    });

    // Cleanup on unmount
    return () => {
      socketInstance.disconnect();
      socketRef.current = null;
    };
  }, []);

  // Emit events with type safety
  const emit = <K extends keyof SocketEvents>(
    event: K,
    data: Parameters<SocketEvents[K]>[0]
  ) => {
    if (socketRef.current) {
      socketRef.current.emit(event, data);
    }
  };

  // Listen to events with type safety
  const on = <K extends keyof SocketEvents>(
    event: K,
    callback: (data: Parameters<SocketEvents[K]>[0]) => void
  ) => {
    if (socketRef.current) {
      (socketRef.current.on as any)(event, callback);
    }
  };

  // Remove event listener
  const off = <K extends keyof SocketEvents>(
    event: K,
    callback?: (data: Parameters<SocketEvents[K]>[0]) => void
  ) => {
    if (socketRef.current) {
      (socketRef.current.off as any)(event, callback);
    }
  };

  return {
    socket,
    isConnected,
    error,
    emit,
    on,
    off,
  };
};
