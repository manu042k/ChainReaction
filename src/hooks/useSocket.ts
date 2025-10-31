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
        ? process.env.SOCKET_SERVER_URL || "https://your-socket-server.com"
        : "http://localhost:3001",
      {
        autoConnect: true,
        transports: ["websocket", "polling"],
      }
    );

    socketRef.current = socketInstance;
    setSocket(socketInstance);

    // Connection event handlers
    socketInstance.on("connect", () => {
      setIsConnected(true);
      setError(null);
    });

    socketInstance.on("disconnect", () => {
      setIsConnected(false);
    });

    socketInstance.on("connect_error", (err) => {
      console.error("❌ Socket.IO connection error:", err);
      setError(err.message);
    });

    socketInstance.on("error", (err) => {
      console.error("❌ Socket.IO error:", err);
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
