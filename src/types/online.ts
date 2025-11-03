import { GameState } from "../components/game/ChainReactionEngine";

export type { GameState };

export interface OnlinePlayer {
  id: string;
  userId: string;
  playerIndex: number;
  name: string;
  isConnected: boolean;
  isBot: boolean;
  joinedAt: Date;
  lastSeen: Date;
}

export interface GameRoom {
  _id?: string;
  roomCode: string;
  hostId: string;
  players: OnlinePlayer[];
  gameState: GameState | null;
  status: "waiting" | "playing" | "finished";
  maxPlayers: number;
  createdAt: Date;
  updatedAt: Date;
  settings: {
    boardSize: {
      rows: number;
      cols: number;
    };
    timeLimit: number; // in seconds, 0 means no limit
  };
}

export interface RoomJoinRequest {
  roomCode: string;
  userId: string;
  userName: string;
  // Optional full player payload for servers that broadcast accurate data
  player?: OnlinePlayer;
}

export interface RoomCreateRequest {
  userId: string;
  userName: string;
  maxPlayers?: number;
  boardSize?: {
    rows: number;
    cols: number;
  };
}

export interface SocketEvents {
  // Client to Server
  JOIN_ROOM: (data: RoomJoinRequest) => void;
  LEAVE_ROOM: (data: { roomCode: string; userId: string }) => void;
  CREATE_ROOM: (data: RoomCreateRequest) => void;
  MAKE_MOVE: (data: {
    roomCode: string;
    userId: string;
    i: number;
    j: number;
  }) => void;
  UNDO_MOVE: (data: { roomCode: string; userId: string }) => void;
  RESTART_GAME: (data: { roomCode: string; userId: string }) => void;
  START_GAME: (data: { roomCode: string; userId: string }) => void;
  DISCONNECT: () => void;
  
  // Voice Chat - Client to Server
  VOICE_JOIN: (data: { roomCode: string; userId: string; peerId: string }) => void;
  VOICE_OFFER: (data: { roomCode: string; offer: RTCSessionDescriptionInit; fromUserId: string; toUserId: string }) => void;
  VOICE_ANSWER: (data: { roomCode: string; answer: RTCSessionDescriptionInit; fromUserId: string; toUserId: string }) => void;
  VOICE_ICE_CANDIDATE: (data: { roomCode: string; candidate: RTCIceCandidateInit; fromUserId: string; toUserId: string }) => void;
  VOICE_MUTE_TOGGLE: (data: { roomCode: string; userId: string; isMuted: boolean }) => void;
  VOICE_LEAVE: (data: { roomCode: string; userId: string }) => void;

  // Server to Client
  ROOM_JOINED: (data: { room: GameRoom; player: OnlinePlayer }) => void;
  ROOM_LEFT: (data: { roomCode: string; playerId: string }) => void;
  ROOM_CREATED: (data: { room: GameRoom; player: OnlinePlayer }) => void;
  GAME_STATE_UPDATED: (data: {
    roomCode: string;
    gameState: GameState;
  }) => void;
  PLAYER_CONNECTED: (data: { roomCode: string; player: OnlinePlayer }) => void;
  PLAYER_DISCONNECTED: (data: { roomCode: string; playerId: string }) => void;
  PLAYER_REPLACED_WITH_BOT: (data: {
    roomCode: string;
    playerId: string;
    botPlayer: OnlinePlayer;
  }) => void;
  MOVE_VALIDATED: (data: {
    roomCode: string;
    success: boolean;
    message?: string;
  }) => void;
  GAME_STARTED: (data: { roomCode: string; gameState: GameState }) => void;
  ERROR: (data: { message: string; code?: string }) => void;
  
  // Voice Chat - Server to Client
  VOICE_PEER_JOINED: (data: { roomCode: string; userId: string; peerId: string }) => void;
  VOICE_OFFER: (data: { roomCode: string; offer: RTCSessionDescriptionInit; fromUserId: string; toUserId: string }) => void;
  VOICE_ANSWER: (data: { roomCode: string; answer: RTCSessionDescriptionInit; fromUserId: string; toUserId: string }) => void;
  VOICE_ICE_CANDIDATE: (data: { roomCode: string; candidate: RTCIceCandidateInit; fromUserId: string; toUserId: string }) => void;
  VOICE_MUTE_TOGGLE: (data: { roomCode: string; userId: string; isMuted: boolean }) => void;
  VOICE_PEER_LEFT: (data: { roomCode: string; userId: string }) => void;
}

export interface BotConfig {
  name: string;
  difficulty: "easy" | "medium" | "hard";
  moveDelay: number; // in milliseconds
}
