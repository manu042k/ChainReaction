import { useEffect, useRef, useState, useCallback } from "react";
import Peer from "peerjs";
import { useSocket } from "./useSocket";
import { OnlinePlayer } from "../types/online";

interface VoiceChatParticipant {
  userId: string;
  peerId: string;
  name: string;
  isMuted: boolean;
  isConnected: boolean;
  audioElement?: HTMLAudioElement;
}

interface UseVoiceChatOptions {
  roomCode: string;
  currentUserId: string;
  players: OnlinePlayer[];
  enabled?: boolean;
}

export const useVoiceChat = ({
  roomCode,
  currentUserId,
  players,
  enabled = true,
}: UseVoiceChatOptions) => {
  const { socket, emit, on, off, isConnected } = useSocket();

  const [isJoined, setIsJoined] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [participants, setParticipants] = useState<
    Map<string, VoiceChatParticipant>
  >(new Map());
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const peerRef = useRef<Peer | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const connectionsRef = useRef<Map<string, any>>(new Map());
  const incomingConnectionsRef = useRef<Map<string, any>>(new Map());
  const audioElementsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const cleanupRef = useRef<(() => void) | null>(null);
  const isJoinedRef = useRef(false);
  const socketRef = useRef(socket);
  const isConnectedRef = useRef(isConnected);
  const currentUserIdRef = useRef(currentUserId);
  const lastAnnouncedPeerIdRef = useRef<string | null>(null);
  const lastAnnouncedConnectionRef = useRef<string | null>(null);
  const hasInitialAnnouncementRef = useRef(false);
  const queuedPeerJoinsRef = useRef<Array<{ userId: string; peerId: string }>>(
    []
  );
  const queuedConnectionsRef = useRef<
    Array<{ peerId: string; remoteUserId: string; remoteUserName: string }>
  >([]);

  // Keep refs in sync
  useEffect(() => {
    socketRef.current = socket;
    isConnectedRef.current = isConnected;
    currentUserIdRef.current = currentUserId;
  }, [socket, isConnected, currentUserId]);

  // Check microphone permission
  const checkPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setHasPermission(true);
      return true;
    } catch (err) {
      console.error("Microphone permission denied:", err);
      setHasPermission(false);
      setError("Microphone permission is required for voice chat");
      return false;
    }
  }, []);

  // Initialize PeerJS
  const initializePeer = useCallback(async () => {
    if (!enabled || peerRef.current || !roomCode) return;

    try {
      // Check WebSocket support
      if (typeof WebSocket === "undefined") {
        console.error("❌ WebSocket not supported in this browser");
        setError(
          "Your browser does not support WebSocket connections required for voice chat."
        );
        return;
      }

      // Generate a unique peer ID based on userId and roomCode
      const peerId = `${currentUserId}_${roomCode}_${Date.now()}`;

      // Use PeerJS Cloud with API key for better reliability
      // Get a FREE API key at: https://peerjs.com/peerserver
      // Set PEERJS_API_KEY in your .env.local file
      const peerjsApiKey = process.env.NEXT_PUBLIC_PEERJS_API_KEY;
      const peer = new Peer(peerId, {
        // Use API key if available (much more reliable than free servers)
        key: peerjsApiKey || undefined,
        // host: "0.peerjs.com",
        // port: 443,
        // path: "/",
        // secure: true,
        debug: 0, // No debug logging
        config: {
          iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:stun1.l.google.com:19302" },
            { urls: "stun:stun2.l.google.com:19302" },
          ],
        },
      });

      // Add timeout to detect if PeerJS never connects
      const connectionTimeout = setTimeout(() => {
        if (!peer.open && !peer.destroyed) {
          // PeerJS is still attempting initial connection
        }
      }, 20000);

      // Poll for PeerJS connection status (fallback if open event doesn't fire)
      let pollAttempts = 0;
      const maxPollAttempts = 120; // Poll for up to 60 seconds (120 * 500ms)
      const pollInterval = setInterval(() => {
        pollAttempts++;
        if (peer.open) {
          clearInterval(pollInterval);
          // Manually trigger the queued connections if open event didn't fire
          if (queuedConnectionsRef.current.length > 0) {
            setTimeout(() => {
              queuedConnectionsRef.current.forEach(
                ({ peerId, remoteUserId, remoteUserName }) => {
                  connectToPeer(peerId, remoteUserId, remoteUserName);
                }
              );
              queuedConnectionsRef.current = [];
            }, 200);
          }
        } else if (peer.destroyed) {
          clearInterval(pollInterval);
        } else if (pollAttempts >= maxPollAttempts) {
          clearInterval(pollInterval);
          setError(
            "Voice connection failed: Unable to connect to voice server. This may be due to network restrictions or server unavailability. Please try a different network or check your firewall settings."
          );
        }
      }, 500); // Check every 500ms

      peerRef.current = peer;

      peer.on("open", (id) => {
        clearTimeout(connectionTimeout);
        clearInterval(pollInterval);
        lastAnnouncedPeerIdRef.current = id;

        // Process any queued connections now that PeerJS is open
        const queuedConnections = queuedConnectionsRef.current;
        if (queuedConnections.length > 0) {
          setTimeout(() => {
            queuedConnections.forEach(
              ({ peerId, remoteUserId, remoteUserName }) => {
                connectToPeer(peerId, remoteUserId, remoteUserName);
              }
            );
            queuedConnectionsRef.current = [];
          }, 200);
        }

        // Announce to room that we're joining voice chat
        const attemptEmit = () => {
          if (socket && isConnected && lastAnnouncedPeerIdRef.current === id) {
            const connectionId = `${id}_${socket.id || "unknown"}`;
            if (lastAnnouncedConnectionRef.current !== connectionId) {
              emit("VOICE_JOIN", {
                roomCode,
                userId: currentUserId,
                peerId: id,
              });
              lastAnnouncedConnectionRef.current = connectionId;
            }
          }
        };
        attemptEmit();
      });

      peer.on("disconnected", () => {
        if (!peer.destroyed) {
          try {
            peer.reconnect();
          } catch (reconnectErr) {
            console.error("Failed to reconnect PeerJS:", reconnectErr);
          }
        }
      });

      peer.on("close", () => {
        if (pollInterval) clearInterval(pollInterval);
        if (connectionTimeout) clearTimeout(connectionTimeout);
      });

      peer.on("error", (err: any) => {
        console.error("PeerJS error:", err);

        // Set error message based on error type
        let errorMsg = `Voice connection error: ${
          err.message || "Unknown error"
        }`;
        if (err.type === "network") {
          errorMsg =
            "Network error connecting to voice server. Please check your internet connection.";
        } else if (err.type === "server-error") {
          errorMsg =
            "Voice server error. The server may be temporarily unavailable.";
        } else if (err.type === "peer-unavailable") {
          errorMsg = "The other player's voice connection is unavailable.";
        }
        setError(errorMsg);

        // Stop polling since we got an error
        if (pollInterval) clearInterval(pollInterval);
        if (connectionTimeout) clearTimeout(connectionTimeout);
      });

      // Handle incoming calls from other peers
      peer.on("call", (call: any) => {
        const remoteUserId = call.peer.split("_")[0]; // Extract userId from peerId

        // Don't answer calls from ourselves (same user in different tabs)
        if (remoteUserId === currentUserId) {
          call.close();
          return;
        }

        // Check if we already have an incoming connection for this user
        if (incomingConnectionsRef.current.has(remoteUserId)) {
          call.close();
          return;
        }

        // If we're making an outgoing call to this user, prefer the incoming one
        if (connectionsRef.current.has(remoteUserId)) {
          // Close the outgoing call and accept the incoming one
          const outgoingCall = connectionsRef.current.get(remoteUserId);
          if (outgoingCall) {
            outgoingCall.close();
            connectionsRef.current.delete(remoteUserId);
          }
        }

        if (!localStreamRef.current) {
          call.close();
          return;
        }

        // Answer the call with our audio stream
        call.answer(localStreamRef.current);

        incomingConnectionsRef.current.set(remoteUserId, call);

        call.on("error", (err: any) => {
          console.error("Incoming call error:", err);
        });

        call.on("close", () => {});

        // Handle remote audio stream
        call.on("stream", (remoteStream: MediaStream) => {
          console.log(
            `✅ Received audio stream from ${remoteUserId}`,
            remoteStream
          );

          // Clean up existing audio element if any
          const existingAudio = audioElementsRef.current.get(remoteUserId);
          if (existingAudio) {
            existingAudio.pause();
            existingAudio.srcObject = null;
          }

          const audio = new Audio();
          audio.srcObject = remoteStream;
          audio.autoplay = true;
          audio.volume = 1.0;

          // Ensure audio plays (browsers may block autoplay)
          audio.play().catch(() => {
            setTimeout(() => {
              audio.play().catch(() => {});
            }, 100);
          });

          audioElementsRef.current.set(remoteUserId, audio);

          setParticipants((prev) => {
            const updated = new Map(prev);
            const participant = updated.get(remoteUserId);
            if (participant) {
              updated.set(remoteUserId, {
                ...participant,
                audioElement: audio,
                isConnected: true,
              });
            }
            return updated;
          });
        });

        call.on("close", () => {
          incomingConnectionsRef.current.delete(remoteUserId);
          audioElementsRef.current.delete(remoteUserId);
          setParticipants((prev) => {
            const updated = new Map(prev);
            const participant = updated.get(remoteUserId);
            if (participant) {
              updated.set(remoteUserId, {
                ...participant,
                isConnected: false,
                audioElement: undefined,
              });
            }
            return updated;
          });
        });
      });
    } catch (err) {
      console.error("Failed to initialize PeerJS:", err);
      setError("Failed to initialize voice chat");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, roomCode, currentUserId, socket, emit, isConnected]);

  // Get microphone access
  const getMicrophoneAccess = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      localStreamRef.current = stream;
      setHasPermission(true);

      // Update mute state based on stream
      stream.getAudioTracks().forEach((track) => {
        track.enabled = !isMuted;
      });

      return true;
    } catch (err) {
      console.error("Failed to access microphone:", err);
      setError("Failed to access microphone. Please check permissions.");
      setHasPermission(false);
      return false;
    }
  }, [isMuted]);

  // Connect to a peer
  const connectToPeer = useCallback(
    (peerId: string, remoteUserId: string, remoteUserName: string) => {
      if (!peerRef.current || !localStreamRef.current) return;

      // Don't connect to ourselves
      if (remoteUserId === currentUserId) {
        console.log("⚠️ Skipping self-connection");
        return;
      }

      // Check if already connected
      if (connectionsRef.current.has(remoteUserId)) {
        console.log("⚠️ Already connected to", remoteUserId);
        return;
      }

      try {
        console.log(
          `📞 Creating call: peerId=${peerId}, remoteUserId=${remoteUserId}`
        );
        console.log(
          `📞 Local stream tracks:`,
          localStreamRef.current.getTracks().length
        );

        console.log(`📞 Attempting to call peer: ${peerId}`);
        console.log(`📞 Our PeerJS ID: ${peerRef.current.id}`);
        console.log(`📞 PeerJS open/connected: ${peerRef.current.open}`);
        console.log(`📞 PeerJS destroyed: ${peerRef.current.destroyed}`);

        // Verify peer is ready - if not, queue the connection
        if (!peerRef.current.open) {
          console.warn(
            `⏳ PeerJS not open yet, queueing connection to ${remoteUserId}`
          );
          // Check if already queued
          const alreadyQueued = queuedConnectionsRef.current.some(
            (q) => q.remoteUserId === remoteUserId
          );
          if (!alreadyQueued) {
            queuedConnectionsRef.current.push({
              peerId,
              remoteUserId,
              remoteUserName,
            });
            console.log(
              `📋 Queued connection to ${remoteUserId}. Will connect when PeerJS opens.`
            );
          }
          return;
        }

        const call = peerRef.current.call(peerId, localStreamRef.current);

        if (!call) {
          console.error("❌ Failed to create call to peer:", peerId);
          return;
        }

        connectionsRef.current.set(remoteUserId, call);
        console.log(
          `✅ Call object created for ${remoteUserId}, waiting for stream...`
        );
        console.log(`📞 Call peer ID: ${call.peer}`);
        console.log(`📞 Call metadata:`, call.metadata);

        // Log connection state changes
        if (call.peerConnection) {
          console.log(
            `📞 PeerConnection state: ${call.peerConnection.connectionState}`
          );
          call.peerConnection.onconnectionstatechange = () => {
            console.log(
              `📞 Connection state changed: ${call.peerConnection?.connectionState}`
            );
          };

          call.peerConnection.oniceconnectionstatechange = () => {
            console.log(
              `📞 ICE connection state: ${call.peerConnection?.iceConnectionState}`
            );
          };
        }

        // Update participant to show connection attempt
        setParticipants((prev) => {
          const updated = new Map(prev);
          const participant = updated.get(remoteUserId);
          if (participant) {
            updated.set(remoteUserId, {
              ...participant,
              isConnected: false, // Still connecting
            });
          }
          return updated;
        });

        // Add timeout to detect stuck connections
        let connectionTimeout: NodeJS.Timeout | null = setTimeout(() => {
          if (!audioElementsRef.current.has(remoteUserId)) {
            console.warn(
              `⚠️ Connection to ${remoteUserId} timed out after 10 seconds`
            );
            setParticipants((prev) => {
              const updated = new Map(prev);
              const participant = updated.get(remoteUserId);
              if (participant && !participant.isConnected) {
                updated.set(remoteUserId, {
                  ...participant,
                  isConnected: false,
                });
              }
              return updated;
            });
          }
          connectionTimeout = null;
        }, 10000); // 10 second timeout

        // Log all call events for debugging
        call.on("error", (err: any) => {
          console.error(`❌ Call error for ${remoteUserId}:`, err);
          if (connectionTimeout) clearTimeout(connectionTimeout);
          setParticipants((prev) => {
            const updated = new Map(prev);
            updated.delete(remoteUserId);
            return updated;
          });
          connectionsRef.current.delete(remoteUserId);
        });

        call.on("close", () => {
          console.log(`🔌 Call closed for ${remoteUserId}`);
          if (connectionTimeout) clearTimeout(connectionTimeout);
          connectionsRef.current.delete(remoteUserId);
          audioElementsRef.current.delete(remoteUserId);
          setParticipants((prev) => {
            const updated = new Map(prev);
            const participant = updated.get(remoteUserId);
            if (participant) {
              updated.set(remoteUserId, {
                ...participant,
                isConnected: false,
              });
            }
            return updated;
          });
        });

        // Handle remote audio stream
        call.on("stream", (remoteStream: MediaStream) => {
          console.log(
            `✅ Received audio stream from ${remoteUserId}`,
            remoteStream
          );
          console.log(`📊 Stream tracks:`, remoteStream.getTracks().length);
          console.log(`📊 Audio tracks:`, remoteStream.getAudioTracks().length);

          // Clear connection timeout since we got the stream
          if (connectionTimeout) {
            clearTimeout(connectionTimeout);
            connectionTimeout = null;
          }

          // Clean up existing audio element if any
          const existingAudio = audioElementsRef.current.get(remoteUserId);
          if (existingAudio) {
            existingAudio.pause();
            existingAudio.srcObject = null;
          }

          const audio = new Audio();
          audio.srcObject = remoteStream;
          audio.autoplay = true;
          audio.volume = 1.0;

          // Ensure audio plays (autoplay may be blocked by browser)
          audio.play().catch((err) => {
            console.error("Error playing remote audio:", err);
            // Some browsers require user interaction, try again later
            setTimeout(() => {
              audio.play().catch(() => {
                console.warn("Audio playback still blocked for", remoteUserId);
              });
            }, 100);
          });

          audioElementsRef.current.set(remoteUserId, audio);

          setParticipants((prev) => {
            const updated = new Map(prev);
            updated.set(remoteUserId, {
              userId: remoteUserId,
              peerId,
              name: remoteUserName,
              isMuted: false,
              isConnected: true, // Mark as connected
              audioElement: audio,
            });
            console.log(`✅ Updated participant ${remoteUserId} as connected`);
            return updated;
          });
        });

        call.on("close", () => {
          connectionsRef.current.delete(remoteUserId);
          audioElementsRef.current.delete(remoteUserId);
          setParticipants((prev) => {
            const updated = new Map(prev);
            updated.delete(remoteUserId);
            return updated;
          });
        });

        call.on("error", (err: any) => {
          console.error(`❌ Outgoing call error to ${remoteUserId}:`, err);
          connectionsRef.current.delete(remoteUserId);
        });
      } catch (err) {
        console.error("Error connecting to peer:", err);
      }
    },
    [currentUserId]
  );

  // Join voice chat
  const joinVoiceChat = useCallback(async () => {
    if (!enabled || isJoined) return;

    const hasPerm = await checkPermission();
    if (!hasPerm) return;

    const gotMic = await getMicrophoneAccess();
    if (!gotMic) return;

    await initializePeer();
    setIsJoined(true);
    isJoinedRef.current = true;
    hasInitialAnnouncementRef.current = false; // Reset when joining
    setError(null);

    // Process any queued peer joins
    if (queuedPeerJoinsRef.current.length > 0) {
      console.log(
        `📋 Processing ${queuedPeerJoinsRef.current.length} queued peer joins`
      );
      const queued = queuedPeerJoinsRef.current;
      queuedPeerJoinsRef.current = []; // Clear queue

      // Process them after a short delay to ensure PeerJS is ready
      setTimeout(() => {
        queued.forEach(({ userId, peerId }) => {
          const player = players.find((p) => p.userId === userId);
          if (player && peerRef.current && localStreamRef.current) {
            console.log(`🔗 Processing queued connection to ${userId}`);
            connectToPeer(peerId, userId, player.name);
          }
        });
      }, 500);
    }
  }, [
    enabled,
    isJoined,
    checkPermission,
    getMicrophoneAccess,
    initializePeer,
    connectToPeer,
    players,
  ]);

  // Internal cleanup function (doesn't update state)
  const cleanupResources = useCallback(() => {
    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }

    // Close all connections
    connectionsRef.current.forEach((conn) => conn.close());
    connectionsRef.current.clear();

    incomingConnectionsRef.current.forEach((conn) => conn.close());
    incomingConnectionsRef.current.clear();

    // Clean up audio elements
    audioElementsRef.current.forEach((audio) => {
      audio.pause();
      audio.srcObject = null;
    });
    audioElementsRef.current.clear();

    // Destroy peer
    if (peerRef.current) {
      peerRef.current.destroy();
      peerRef.current = null;
    }
  }, []);

  // Store cleanup function in ref for stable access
  cleanupRef.current = cleanupResources;

  // Leave voice chat (public API - includes state updates)
  const leaveVoiceChat = useCallback(() => {
    cleanupResources();

    // Notify server
    if (socket && isConnected && roomCode && currentUserId) {
      emit("VOICE_LEAVE", { roomCode, userId: currentUserId });
    }

    setIsJoined(false);
    isJoinedRef.current = false;
    hasInitialAnnouncementRef.current = false; // Reset when leaving
    lastAnnouncedConnectionRef.current = null; // Reset connection tracking
    setParticipants(new Map());
  }, [roomCode, currentUserId, socket, emit, isConnected, cleanupResources]);

  // Toggle mute
  const toggleMute = useCallback(() => {
    if (!localStreamRef.current) return;

    const newMuted = !isMuted;
    setIsMuted(newMuted);

    localStreamRef.current.getAudioTracks().forEach((track) => {
      track.enabled = !newMuted;
    });

    // Notify other players
    if (socket && isConnected) {
      emit("VOICE_MUTE_TOGGLE", {
        roomCode,
        userId: currentUserId,
        isMuted: newMuted,
      });
    }
  }, [isMuted, roomCode, currentUserId, socket, emit, isConnected]);

  // Set up socket event listeners (always listen, even before joining voice chat)
  useEffect(() => {
    if (!socket) return;

    // Always listen for peer joins (to queue them if not ready)
    const handlePeerJoined = (data: {
      roomCode: string;
      userId: string;
      peerId: string;
    }) => {
      console.log("🔔 VOICE_PEER_JOINED event received:", data);
      console.log("🔍 Debug: Current userId =", currentUserId);
      console.log("🔍 Debug: Remote userId =", data.userId);
      console.log("🔍 Debug: Same user?", data.userId === currentUserId);

      // Skip if wrong room
      if (data.roomCode !== roomCode) {
        console.log("⚠️ Ignoring peer joined (wrong room)");
        return;
      }

      // Skip if same user (can't voice chat with yourself)
      if (data.userId === currentUserId) {
        console.log(
          "⚠️ Ignoring peer joined - same user detected. Voice chat requires different users!"
        );
        console.log(
          "💡 Tip: Open the game in a different browser or use an incognito window with a different account"
        );
        setError(
          "Cannot connect: Same user detected. Voice chat requires different users/accounts."
        );
        return;
      }

      // If we haven't joined voice chat yet, queue this announcement
      if (!isJoinedRef.current || !peerRef.current) {
        console.log("📋 Queueing peer join (not ready yet):", data.userId);
        queuedPeerJoinsRef.current.push({
          userId: data.userId,
          peerId: data.peerId,
        });
        return;
      }

      // Find player info
      const player = players.find((p) => p.userId === data.userId);
      console.log("👤 Found player:", player);
      console.log("🔌 PeerJS ref available:", !!peerRef.current);
      console.log("🎤 Local stream available:", !!localStreamRef.current);

      if (player && peerRef.current) {
        // Add to participants list
        setParticipants((prev) => {
          const updated = new Map(prev);
          if (!updated.has(data.userId)) {
            updated.set(data.userId, {
              userId: data.userId,
              peerId: data.peerId,
              name: player.name,
              isMuted: false,
              isConnected: false,
            });
          }
          return updated;
        });

        // Connect to this peer
        console.log(
          `🔗 Attempting to connect to peer ${data.userId} with peerId ${data.peerId}`
        );
        connectToPeer(data.peerId, data.userId, player.name || "Unknown");
      }
    };

    const handleMuteToggle = (data: {
      roomCode: string;
      userId: string;
      isMuted: boolean;
    }) => {
      if (data.roomCode !== roomCode || data.userId === currentUserId) return;

      setParticipants((prev) => {
        const updated = new Map(prev);
        const participant = updated.get(data.userId);
        if (participant) {
          updated.set(data.userId, {
            ...participant,
            isMuted: data.isMuted,
          });
        }
        return updated;
      });
    };

    const handlePeerLeft = (data: { roomCode: string; userId: string }) => {
      if (data.roomCode !== roomCode || data.userId === currentUserId) return;

      // Close connection
      const conn = connectionsRef.current.get(data.userId);
      if (conn) {
        conn.close();
        connectionsRef.current.delete(data.userId);
      }

      // Clean up audio
      const audio = audioElementsRef.current.get(data.userId);
      if (audio) {
        audio.pause();
        audio.srcObject = null;
        audioElementsRef.current.delete(data.userId);
      }

      setParticipants((prev) => {
        const updated = new Map(prev);
        updated.delete(data.userId);
        return updated;
      });
    };

    on("VOICE_PEER_JOINED", handlePeerJoined);
    on("VOICE_MUTE_TOGGLE", handleMuteToggle);
    on("VOICE_PEER_LEFT", handlePeerLeft);

    return () => {
      off("VOICE_PEER_JOINED", handlePeerJoined);
      off("VOICE_MUTE_TOGGLE", handleMuteToggle);
      off("VOICE_PEER_LEFT", handlePeerLeft);
    };
  }, [socket, roomCode, currentUserId, players, connectToPeer, on, off]);

  // Set up socket event listeners and handle reconnection
  useEffect(() => {
    if (!socket) return;

    // If socket reconnects and we're already joined, re-announce our presence
    // Only announce once per connection session to prevent infinite loops
    const handleReconnect = () => {
      if (isJoinedRef.current && peerRef.current && peerRef.current.id) {
        const peerId = peerRef.current.id;
        if (peerId && roomCode && currentUserId && socket.id) {
          const connectionId = `${peerId}_${socket.id}`;
          // Only announce if this is a new connection session
          if (lastAnnouncedConnectionRef.current !== connectionId) {
            console.log("🔄 Re-announcing voice join after socket reconnect");
            emit("VOICE_JOIN", {
              roomCode,
              userId: currentUserId,
              peerId: peerId,
            });
            lastAnnouncedConnectionRef.current = connectionId;
          }
        }
      }
    };

    // Listen for socket reconnection (only fires on actual reconnect, not initial connect)
    const handleReconnectEvent = () => {
      if (isJoinedRef.current) {
        // Reset connection tracking on reconnect so we can announce again
        lastAnnouncedConnectionRef.current = null;
        handleReconnect();
      }
    };

    socket.on("reconnect", handleReconnectEvent);

    // For initial connection, announce if we're already joined (only once)
    // Use ref to track across effect re-runs
    const handleInitialConnection = () => {
      if (
        !hasInitialAnnouncementRef.current &&
        isConnected &&
        isJoined &&
        peerRef.current?.id &&
        socket.id
      ) {
        const peerId = peerRef.current.id;
        const connectionId = `${peerId}_${socket.id}`;
        if (lastAnnouncedConnectionRef.current !== connectionId) {
          console.log("📢 Announcing voice join on initial socket connection");
          emit("VOICE_JOIN", {
            roomCode,
            userId: currentUserId,
            peerId: peerId,
          });
          lastAnnouncedConnectionRef.current = connectionId;
          hasInitialAnnouncementRef.current = true;
        }
      }
    };

    // Only check initial connection if socket is already connected
    if (isConnected && isJoined && !hasInitialAnnouncementRef.current) {
      handleInitialConnection();
    }

    const handlePeerJoined = (data: {
      roomCode: string;
      userId: string;
      peerId: string;
    }) => {
      console.log("🔔 VOICE_PEER_JOINED event received:", data);

      if (data.roomCode !== roomCode || data.userId === currentUserId) {
        console.log("⚠️ Ignoring peer joined (wrong room or self)");
        return;
      }

      // If we haven't joined voice chat yet, queue this announcement
      if (!isJoined || !peerRef.current) {
        console.log("📋 Queueing peer join (not ready yet):", data.userId);
        queuedPeerJoinsRef.current.push({
          userId: data.userId,
          peerId: data.peerId,
        });
        return;
      }

      // Find player info
      const player = players.find((p) => p.userId === data.userId);
      console.log("👤 Found player:", player);
      console.log("🔌 PeerJS ref available:", !!peerRef.current);
      console.log("🎤 Local stream available:", !!localStreamRef.current);

      if (player && peerRef.current) {
        // Add to participants list
        setParticipants((prev) => {
          const updated = new Map(prev);
          if (!updated.has(data.userId)) {
            updated.set(data.userId, {
              userId: data.userId,
              peerId: data.peerId,
              name: player.name,
              isMuted: false,
              isConnected: false,
            });
          }
          return updated;
        });

        // Connect to this peer
        console.log(
          `🔗 Attempting to connect to peer ${data.userId} with peerId ${data.peerId}`
        );
        connectToPeer(data.peerId, data.userId, player.name || "Unknown");
      }
    };

    const handleMuteToggle = (data: {
      roomCode: string;
      userId: string;
      isMuted: boolean;
    }) => {
      if (data.roomCode !== roomCode || data.userId === currentUserId) return;

      setParticipants((prev) => {
        const updated = new Map(prev);
        const participant = updated.get(data.userId);
        if (participant) {
          updated.set(data.userId, {
            ...participant,
            isMuted: data.isMuted,
          });
        }
        return updated;
      });
    };

    const handlePeerLeft = (data: { roomCode: string; userId: string }) => {
      if (data.roomCode !== roomCode || data.userId === currentUserId) return;

      // Close connection
      const conn = connectionsRef.current.get(data.userId);
      if (conn) {
        conn.close();
        connectionsRef.current.delete(data.userId);
      }

      // Clean up audio
      const audio = audioElementsRef.current.get(data.userId);
      if (audio) {
        audio.pause();
        audio.srcObject = null;
        audioElementsRef.current.delete(data.userId);
      }

      setParticipants((prev) => {
        const updated = new Map(prev);
        updated.delete(data.userId);
        return updated;
      });
    };

    on("VOICE_PEER_JOINED", handlePeerJoined);
    on("VOICE_MUTE_TOGGLE", handleMuteToggle);
    on("VOICE_PEER_LEFT", handlePeerLeft);

    return () => {
      socket.off("reconnect", handleReconnectEvent);
      off("VOICE_PEER_JOINED", handlePeerJoined);
      off("VOICE_MUTE_TOGGLE", handleMuteToggle);
      off("VOICE_PEER_LEFT", handlePeerLeft);
    };
  }, [
    socket,
    isConnected,
    isJoined,
    roomCode,
    currentUserId,
    players,
    connectToPeer,
    on,
    off,
    emit,
  ]);

  // Update participants when players change
  useEffect(() => {
    if (!isJoined) return;

    // Remove participants who are no longer in the room
    setParticipants((prev) => {
      const updated = new Map(prev);
      const playerUserIds = new Set(players.map((p) => p.userId));

      updated.forEach((participant, userId) => {
        if (!playerUserIds.has(userId) && userId !== currentUserId) {
          // Clean up connection
          const conn = connectionsRef.current.get(userId);
          if (conn) {
            conn.close();
            connectionsRef.current.delete(userId);
          }

          // Clean up audio
          const audio = audioElementsRef.current.get(userId);
          if (audio) {
            audio.pause();
            audio.srcObject = null;
            audioElementsRef.current.delete(userId);
          }

          updated.delete(userId);
        }
      });

      return updated;
    });
  }, [players, isJoined, currentUserId]);

  // Cleanup on unmount or when roomCode changes
  useEffect(() => {
    // Store current roomCode for cleanup
    const currentRoomCode = roomCode;

    // Cleanup when roomCode changes (user left room) or component unmounts
    return () => {
      // Only clean up resources, don't update state in cleanup
      if (cleanupRef.current) {
        cleanupRef.current();
      }

      // Only notify server if we're still joined and connected
      if (
        isJoinedRef.current &&
        socketRef.current &&
        isConnectedRef.current &&
        currentRoomCode &&
        currentUserIdRef.current
      ) {
        try {
          socketRef.current.emit("VOICE_LEAVE", {
            roomCode: currentRoomCode,
            userId: currentUserIdRef.current,
          });
        } catch (err) {
          // Ignore errors during cleanup
        }
      }
    };
  }, [roomCode]); // Only depend on roomCode - cleanup runs when room changes or component unmounts

  // Manually play all audio elements (useful if autoplay is blocked)
  const playAllAudio = useCallback(() => {
    audioElementsRef.current.forEach((audio, userId) => {
      if (audio.paused) {
        audio.play().catch((err) => {
          console.warn(`Failed to play audio for ${userId}:`, err);
        });
      }
    });
  }, []);

  return {
    isJoined,
    isMuted,
    participants: Array.from(participants.values()),
    error,
    hasPermission,
    joinVoiceChat,
    leaveVoiceChat,
    toggleMute,
    playAllAudio,
  };
};
