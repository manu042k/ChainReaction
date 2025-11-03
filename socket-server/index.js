const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    // Allow Next.js dev server by default
    origin: process.env.CLIENT_URL || "http://localhost:3003",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

const PORT = process.env.SOCKET_PORT || 3001;

// Store active game engines for each room
const activeGames = new Map();
const botPlayers = new Map();
const disconnectionTimers = new Map();
// Track participants per room (by userId) for simple validations
const roomParticipants = new Map(); // Map<roomCode, Set<userId>>
// Track room status and mappings
const roomStatus = new Map(); // Map<roomCode, 'waiting'|'playing'|'finished'>
const roomUserToIndex = new Map(); // Map<roomCode, Map<userId, playerIndex>>

// --- Simple Chain Reaction engine (node side) ---
function createGameState(rows, cols, numPlayers) {
  const board = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ orbs: 0, owner: null }))
  );
  return {
    board,
    players: Array.from({ length: numPlayers }, (_, i) => i),
    currentPlayerIndex: 0,
    winner: null,
    gameOver: false,
    rows,
    cols,
    moveCount: 0,
    originalPlayerCount: numPlayers,
  };
}

function getCriticalMass(state, i, j) {
  const { rows, cols } = state;
  const isCorner =
    (i === 0 && j === 0) ||
    (i === 0 && j === cols - 1) ||
    (i === rows - 1 && j === 0) ||
    (i === rows - 1 && j === cols - 1);
  const isEdge = i === 0 || i === rows - 1 || j === 0 || j === cols - 1;
  if (isCorner) return 2;
  if (isEdge) return 3;
  return 4;
}

function getNeighbors(state, i, j) {
  const { rows, cols } = state;
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  const res = [];
  for (const [di, dj] of dirs) {
    const ni = i + di;
    const nj = j + dj;
    if (ni >= 0 && ni < rows && nj >= 0 && nj < cols) res.push([ni, nj]);
  }
  return res;
}

function eliminatePlayers(state) {
  const { board, players } = state;
  const playersWithCells = new Set();
  for (let i = 0; i < state.rows; i++) {
    for (let j = 0; j < state.cols; j++) {
      const cell = board[i][j];
      if (cell.owner !== null) playersWithCells.add(cell.owner);
    }
  }
  if (players.length > 2 && state.moveCount >= state.originalPlayerCount) {
    const activePlayers = players.filter((p) => playersWithCells.has(p));
    if (activePlayers.length !== players.length && activePlayers.length >= 2) {
      const currentPlayerId = state.players[state.currentPlayerIndex];
      state.players = activePlayers;
      const newIndex = activePlayers.indexOf(currentPlayerId);
      state.currentPlayerIndex = newIndex >= 0 ? newIndex : 0;
    }
  }
}

function canPlayerMakeMove(state, playerId) {
  if (!state.players.includes(playerId)) return false;
  for (let i = 0; i < state.rows; i++) {
    for (let j = 0; j < state.cols; j++) {
      const cell = state.board[i][j];
      if (cell.owner === null || cell.owner === playerId) return true;
    }
  }
  return false;
}

function moveToNextPlayer(state) {
  const { players } = state;
  let attempts = 0;
  const maxAttempts = players.length;
  do {
    state.currentPlayerIndex = (state.currentPlayerIndex + 1) % players.length;
    attempts++;
  } while (attempts < maxAttempts && !canPlayerMakeMove(state, players[state.currentPlayerIndex]));
  if (attempts >= maxAttempts) state.gameOver = true;
}

function explode(state, i, j, playerId) {
  const cell = state.board[i][j];
  const critical = getCriticalMass(state, i, j);
  cell.orbs -= critical;
  if (cell.orbs === 0) cell.owner = null;
  const neighbors = getNeighbors(state, i, j);
  for (const [ni, nj] of neighbors) {
    const ncell = state.board[ni][nj];
    ncell.orbs += 1;
    ncell.owner = playerId;
    const ncrit = getCriticalMass(state, ni, nj);
    if (ncell.orbs >= ncrit) explode(state, ni, nj, playerId);
  }
}

function checkWinner(state) {
  const { players } = state;
  if (players.length === 1) {
    state.winner = players[0];
    state.gameOver = true;
    return;
  }
  if (state.moveCount < state.originalPlayerCount) return;
  const playersWithCells = new Set();
  const canMove = new Set();
  for (let i = 0; i < state.rows; i++) {
    for (let j = 0; j < state.cols; j++) {
      const cell = state.board[i][j];
      if (cell.owner !== null) playersWithCells.add(cell.owner);
    }
  }
  for (const p of players) if (canPlayerMakeMove(state, p)) canMove.add(p);
  if (playersWithCells.size === 1) {
    state.winner = Array.from(playersWithCells)[0];
    state.gameOver = true;
  } else if (canMove.size === 1) {
    state.winner = Array.from(canMove)[0];
    state.gameOver = true;
  } else if (canMove.size === 0) {
    state.gameOver = true;
  }
}

function applyMove(state, i, j, playerId) {
  if (state.gameOver) return false;
  const currentPlayer = state.players[state.currentPlayerIndex];
  if (playerId !== currentPlayer) return false;
  if (i < 0 || i >= state.rows || j < 0 || j >= state.cols) return false;
  const cell = state.board[i][j];
  if (cell.owner !== null && cell.owner !== playerId) return false;
  cell.orbs += 1;
  cell.owner = playerId;
  state.moveCount++;
  const critical = getCriticalMass(state, i, j);
  if (cell.orbs >= critical) explode(state, i, j, playerId);
  eliminatePlayers(state);
  moveToNextPlayer(state);
  checkWinner(state);
  return true;
}

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  // Join room
  socket.on('JOIN_ROOM', async (data) => {
    try {
      const { roomCode, userId, userName, player: providedPlayer } = data;

      // Track participant (even if already joined) to ensure START_GAME validation works
      const existingSet = roomParticipants.get(roomCode) || new Set();
      existingSet.add(userId);
      roomParticipants.set(roomCode, existingSet);

      // If room is playing: allow only existing participants to rejoin; reject new entrants
      const isPlaying = roomStatus.get(roomCode) === 'playing';
      const existingMapForRoom = roomUserToIndex.get(roomCode) || new Map();
      const isParticipant = existingMapForRoom.has(userId);
      if (isPlaying && !isParticipant) {
        socket.emit('ERROR', { message: 'Game has already started' });
        return;
      }

      // If already joined this socket room, don't rejoin; otherwise join now
      const alreadyInRoom = socket.rooms && socket.rooms.has(roomCode);
      if (!alreadyInRoom) {
        // Join socket room
        socket.join(roomCode);
      }

      // Track participant (already done above, keep set consistent)

      // Prefer the full player provided by the client (from REST join response)
      const player = providedPlayer || {
        id: `${userId}_${Date.now()}`,
        userId,
        playerIndex: 0,
        name: userName,
        isConnected: true,
        isBot: false,
        joinedAt: new Date(),
        lastSeen: new Date(),
      };

      // Notify room that a player connected only if game hasn't started yet
      if (!isPlaying) {
        io.to(roomCode).emit('PLAYER_CONNECTED', {
          roomCode,
          player,
        });
      }

      // Track userId -> playerIndex mapping for correct ordering at game start
      const map = roomUserToIndex.get(roomCode) || new Map();
      if (providedPlayer && typeof providedPlayer.playerIndex === 'number') {
        map.set(userId, providedPlayer.playerIndex);
      } else if (!map.has(userId)) {
        // Fallback: assign next available index if unknown
        map.set(userId, 0);
      }
      roomUserToIndex.set(roomCode, map);

      // If game already started, immediately send current game state to this socket
      if (isPlaying) {
        const state = activeGames.get(roomCode);
        if (state) {
          socket.emit('GAME_STARTED', { roomCode, gameState: state });
        }
      }

    } catch (error) {
      console.error('Error joining room:', error);
      socket.emit('ERROR', { message: 'Failed to join room' });
    }
  });

  // Leave room
  socket.on('LEAVE_ROOM', async (data) => {
    try {
      const { roomCode, userId } = data;

      socket.leave(roomCode);
      const set = roomParticipants.get(roomCode);
      if (set) {
        set.delete(userId);
        if (set.size === 0) roomParticipants.delete(roomCode);
      }
      socket.emit('ROOM_LEFT', { roomCode, playerId: userId });
      socket.to(roomCode).emit('PLAYER_DISCONNECTED', { roomCode, playerId: userId });

    } catch (error) {
      console.error('Error leaving room:', error);
      socket.emit('ERROR', { message: 'Failed to leave room' });
    }
  });

  // Start game
  socket.on('START_GAME', async (data) => {
    try {
      const { roomCode, userId } = data;

      // Require at least 2 participants in the room
      const set = roomParticipants.get(roomCode) || new Set();
      if (set.size < 2) {
        socket.emit('ERROR', { message: 'Need at least 2 players to start' });
        return;
      }

      // Initialize a fresh game state (board, players, etc.)
      const rows = 9;
      const cols = 6;
      const existingMap = roomUserToIndex.get(roomCode) || new Map();
      const indices = Array.from(existingMap.values());
      const maxIndex = indices.length ? Math.max(...indices) : 1;
      const numPlayers = Math.min(Math.max(maxIndex + 1, 2), 4);
      const gameState = createGameState(rows, cols, numPlayers);

      // Freeze mapping of userId -> playerIndex for this game, preferring stored indices
      const mapping = new Map(existingMap);
      roomUserToIndex.set(roomCode, mapping);

      // Mark room as playing and store state
      roomStatus.set(roomCode, 'playing');
      activeGames.set(roomCode, gameState);

      io.to(roomCode).emit('GAME_STARTED', { roomCode, gameState });

    } catch (error) {
      console.error('Error starting game:', error);
      socket.emit('ERROR', { message: 'Failed to start game' });
    }
  });

  // Make move
  socket.on('MAKE_MOVE', async (data) => {
    try {
      const { roomCode, userId, i, j } = data;

      const state = activeGames.get(roomCode);
      const mapping = roomUserToIndex.get(roomCode);
      if (!state || !mapping) {
        socket.emit('ERROR', { message: 'Game not started' });
        return;
      }

      const playerIndex = mapping.get(userId);
      if (playerIndex === undefined) {
        socket.emit('ERROR', { message: 'Not a participant in this game' });
        return;
      }

      const ok = applyMove(state, i, j, playerIndex);
      socket.emit('MOVE_VALIDATED', { roomCode, success: ok });
      if (!ok) return;

      // Broadcast updated game state
      io.to(roomCode).emit('GAME_STATE_UPDATED', { roomCode, gameState: state });

    } catch (error) {
      console.error('Error making move:', error);
      socket.emit('ERROR', { message: 'Failed to make move' });
    }
  });

  // Voice chat signaling events
  socket.on('VOICE_JOIN', (data) => {
    try {
      const { roomCode, userId, peerId } = data;
      console.log(`[VOICE] User ${userId} joining voice in room ${roomCode} with peerId ${peerId}`);
      
      // Ensure socket is in the room (in case they joined voice before room)
      if (!socket.rooms.has(roomCode)) {
        socket.join(roomCode);
        console.log(`[VOICE] Socket added to room ${roomCode}`);
      }
      
      // Broadcast to other players in room that this user wants to join voice
      socket.to(roomCode).emit('VOICE_PEER_JOINED', {
        roomCode,
        userId,
        peerId,
      });
      console.log(`[VOICE] Broadcasted VOICE_PEER_JOINED for ${userId} to room ${roomCode}`);
    } catch (error) {
      console.error('Error in VOICE_JOIN:', error);
    }
  });

  socket.on('VOICE_OFFER', (data) => {
    try {
      const { roomCode, offer, fromUserId, toUserId } = data;
      // Forward WebRTC offer to target user
      socket.to(roomCode).emit('VOICE_OFFER', {
        roomCode,
        offer,
        fromUserId,
        toUserId,
      });
    } catch (error) {
      console.error('Error in VOICE_OFFER:', error);
    }
  });

  socket.on('VOICE_ANSWER', (data) => {
    try {
      const { roomCode, answer, fromUserId, toUserId } = data;
      // Forward WebRTC answer to target user
      socket.to(roomCode).emit('VOICE_ANSWER', {
        roomCode,
        answer,
        fromUserId,
        toUserId,
      });
    } catch (error) {
      console.error('Error in VOICE_ANSWER:', error);
    }
  });

  socket.on('VOICE_ICE_CANDIDATE', (data) => {
    try {
      const { roomCode, candidate, fromUserId, toUserId } = data;
      // Forward ICE candidate to target user
      socket.to(roomCode).emit('VOICE_ICE_CANDIDATE', {
        roomCode,
        candidate,
        fromUserId,
        toUserId,
      });
    } catch (error) {
      console.error('Error in VOICE_ICE_CANDIDATE:', error);
    }
  });

  socket.on('VOICE_MUTE_TOGGLE', (data) => {
    try {
      const { roomCode, userId, isMuted } = data;
      // Broadcast mute status to all players in room
      socket.to(roomCode).emit('VOICE_MUTE_TOGGLE', {
        roomCode,
        userId,
        isMuted,
      });
    } catch (error) {
      console.error('Error in VOICE_MUTE_TOGGLE:', error);
    }
  });

  socket.on('VOICE_LEAVE', (data) => {
    try {
      const { roomCode, userId } = data;
      // Notify other players that user left voice chat
      socket.to(roomCode).emit('VOICE_PEER_LEFT', {
        roomCode,
        userId,
      });
    } catch (error) {
      console.error('Error in VOICE_LEAVE:', error);
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
  });
});

// Start server
server.listen(PORT, () => {
});





