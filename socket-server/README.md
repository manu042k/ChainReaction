# Socket Server

A real-time multiplayer game server for **Chain Reaction**, built with Socket.IO and Node.js. This server handles game state synchronization, room management, and WebRTC signaling for voice chat in a multiplayer Chain Reaction game.

## Overview

The Socket Server provides the backend infrastructure for real-time multiplayer gameplay, managing:

- Game state synchronization across all connected clients
- Room-based matchmaking and player management
- WebRTC signaling for peer-to-peer voice chat
- Move validation and game logic enforcement
- Player reconnection handling

## Features

### Core Functionality

- **Real-time Game State Synchronization**: Broadcasts game state updates to all players in a room
- **Room-based Multiplayer**: Supports multiple concurrent game rooms with isolated game states
- **Move Validation**: Server-side validation ensures game rules are enforced
- **Player Reconnection**: Allows players to rejoin active games and receive current state

### Voice Chat

- **WebRTC Signaling**: Facilitates peer-to-peer voice connections through signaling
- **Mute/Unmute Support**: Real-time mute status synchronization
- **Peer Management**: Tracks voice chat participants and handles join/leave events

### Game Logic

- **Chain Reaction Engine**: Complete server-side implementation of Chain Reaction game mechanics
- **Player Elimination**: Automatically removes eliminated players from the game
- **Win Condition Detection**: Detects game end conditions and declares winners
- **Turn Management**: Enforces turn order and validates player moves

## Prerequisites

- **Node.js** 20 or higher
- **npm** (comes with Node.js)
- For Docker deployment: **Docker** installed

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```env
SOCKET_PORT=3001
CLIENT_URL=http://localhost:3003
```

**Environment Variables:**

- `SOCKET_PORT`: Port the server listens on (default: `3001`)
- `CLIENT_URL`: URL of your Next.js application for CORS configuration (default: `http://localhost:3003`)

### 3. Start the Server

**Production:**

```bash
npm start
```

**Development (with auto-reload):**

```bash
npm run dev
```

The server will start on `http://localhost:3001` (or your configured `SOCKET_PORT`).

## API Endpoints

### Health Check

**GET** `/health`

Returns server status and timestamp.

**Response:**

```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Socket.IO Events

### Client → Server Events

#### Room Management

**`JOIN_ROOM`**
Join a game room. Players can join before a game starts, or rejoin an active game if they were previously a participant.

```javascript
socket.emit('JOIN_ROOM', {
  roomCode: string,      // Unique room identifier
  userId: string,         // User identifier
  userName: string,       // Display name
  player?: {              // Optional: Full player object from REST API
    id: string,
    userId: string,
    playerIndex: number,
    name: string,
    isConnected: boolean,
    isBot: boolean,
    joinedAt: Date,
    lastSeen: Date
  }
});
```

**`LEAVE_ROOM`**
Leave a game room.

```javascript
socket.emit("LEAVE_ROOM", {
  roomCode: string,
  userId: string,
});
```

#### Game Actions

**`START_GAME`**
Start a new game in the room. Requires at least 2 players.

```javascript
socket.emit("START_GAME", {
  roomCode: string,
  userId: string,
});
```

**`MAKE_MOVE`**
Make a move on the game board.

```javascript
socket.emit("MAKE_MOVE", {
  roomCode: string,
  userId: string,
  i: number, // Row index (0-based)
  j: number, // Column index (0-based)
});
```

#### Voice Chat Signaling

**`VOICE_JOIN`**
Join voice chat in a room.

```javascript
socket.emit("VOICE_JOIN", {
  roomCode: string,
  userId: string,
  peerId: string, // WebRTC peer identifier
});
```

**`VOICE_OFFER`**
Send WebRTC offer to establish peer connection.

```javascript
socket.emit("VOICE_OFFER", {
  roomCode: string,
  offer: RTCSessionDescriptionInit,
  fromUserId: string,
  toUserId: string,
});
```

**`VOICE_ANSWER`**
Send WebRTC answer in response to an offer.

```javascript
socket.emit("VOICE_ANSWER", {
  roomCode: string,
  answer: RTCSessionDescriptionInit,
  fromUserId: string,
  toUserId: string,
});
```

**`VOICE_ICE_CANDIDATE`**
Send ICE candidate for WebRTC connection.

```javascript
socket.emit("VOICE_ICE_CANDIDATE", {
  roomCode: string,
  candidate: RTCIceCandidateInit,
  fromUserId: string,
  toUserId: string,
});
```

**`VOICE_MUTE_TOGGLE`**
Toggle mute status for voice chat.

```javascript
socket.emit("VOICE_MUTE_TOGGLE", {
  roomCode: string,
  userId: string,
  isMuted: boolean,
});
```

**`VOICE_LEAVE`**
Leave voice chat.

```javascript
socket.emit("VOICE_LEAVE", {
  roomCode: string,
  userId: string,
});
```

### Server → Client Events

#### Room Events

**`PLAYER_CONNECTED`**
Emitted when a player joins the room (only if game hasn't started).

```javascript
{
  roomCode: string,
  player: {
    id: string,
    userId: string,
    playerIndex: number,
    name: string,
    isConnected: boolean,
    isBot: boolean,
    joinedAt: Date,
    lastSeen: Date
  }
}
```

**`PLAYER_DISCONNECTED`**
Emitted when a player leaves the room.

```javascript
{
  roomCode: string,
  playerId: string
}
```

**`ROOM_LEFT`**
Confirmation that you successfully left the room.

```javascript
{
  roomCode: string,
  playerId: string
}
```

#### Game Events

**`GAME_STARTED`**
Emitted when a game starts in the room. Also sent to players rejoining an active game.

```javascript
{
  roomCode: string,
  gameState: {
    board: Array<Array<{orbs: number, owner: number|null}>>,
    players: number[],
    currentPlayerIndex: number,
    winner: number|null,
    gameOver: boolean,
    rows: number,
    cols: number,
    moveCount: number,
    originalPlayerCount: number
  }
}
```

**`GAME_STATE_UPDATED`**
Emitted after a valid move is made, containing the updated game state.

```javascript
{
  roomCode: string,
  gameState: GameState  // Same structure as GAME_STARTED
}
```

**`MOVE_VALIDATED`**
Response to a move attempt, indicating success or failure.

```javascript
{
  roomCode: string,
  success: boolean      // true if move was valid and applied
}
```

#### Voice Chat Events

**`VOICE_PEER_JOINED`**
Emitted when a peer joins voice chat.

```javascript
{
  roomCode: string,
  userId: string,
  peerId: string
}
```

**`VOICE_PEER_LEFT`**
Emitted when a peer leaves voice chat.

```javascript
{
  roomCode: string,
  userId: string
}
```

**`VOICE_OFFER`**
Received WebRTC offer from another peer.

```javascript
{
  roomCode: string,
  offer: RTCSessionDescriptionInit,
  fromUserId: string,
  toUserId: string
}
```

**`VOICE_ANSWER`**
Received WebRTC answer from another peer.

```javascript
{
  roomCode: string,
  answer: RTCSessionDescriptionInit,
  fromUserId: string,
  toUserId: string
}
```

**`VOICE_ICE_CANDIDATE`**
Received ICE candidate from another peer.

```javascript
{
  roomCode: string,
  candidate: RTCIceCandidateInit,
  fromUserId: string,
  toUserId: string
}
```

**`VOICE_MUTE_TOGGLE`**
Received mute status update from a peer.

```javascript
{
  roomCode: string,
  userId: string,
  isMuted: boolean
}
```

#### Error Events

**`ERROR`**
Emitted when an error occurs.

```javascript
{
  message: string; // Error description
}
```

## Game Rules (Chain Reaction)

The server implements the classic Chain Reaction game:

- **Board**: 9 rows × 6 columns (configurable)
- **Players**: 2-4 players per game
- **Critical Mass**:
  - Corner cells: 2 orbs
  - Edge cells: 3 orbs
  - Interior cells: 4 orbs
- **Mechanics**:
  - Players place orbs on empty cells or their own cells
  - When a cell reaches critical mass, it explodes and distributes orbs to adjacent cells
  - Explosions can trigger chain reactions
  - Players are eliminated when they have no cells remaining
  - Last player with cells wins

## Deployment

### Docker

**Build the image:**

```bash
docker build -t socket-server:latest .
```

**Run the container:**

```bash
docker run -p 3001:3001 \
  -e SOCKET_PORT=3001 \
  -e CLIENT_URL=https://your-nextjs-app.com \
  socket-server:latest
```

### Azure Container Apps

See `azure-deploy.sh` for automated deployment to Azure Container Apps.

**Quick deploy:**

1. Update configuration in `azure-deploy.sh`
2. Run the deployment script:
   ```bash
   ./azure-deploy.sh
   ```

## Architecture

### Data Structures

- **`activeGames`**: Map of room codes to game state objects
- **`roomParticipants`**: Map of room codes to sets of user IDs
- **`roomStatus`**: Map of room codes to status ('waiting', 'playing', 'finished')
- **`roomUserToIndex`**: Map of room codes to user ID → player index mappings

### Game State Flow

1. Players join a room via `JOIN_ROOM`
2. When ready, a player calls `START_GAME` (requires ≥2 players)
3. Server creates a fresh game state and broadcasts `GAME_STARTED`
4. Players make moves via `MAKE_MOVE`
5. Server validates moves, updates state, and broadcasts `GAME_STATE_UPDATED`
6. Game continues until a winner is determined or game ends

### Reconnection Handling

- Players can rejoin active games if they were previously participants
- New players cannot join a game that has already started
- Rejoining players receive the current game state immediately

## Development

### Project Structure

```
socket-server/
├── index.js              # Main server file with Socket.IO handlers
├── config.js             # Configuration helper
├── package.json          # Dependencies and scripts
├── Dockerfile            # Docker container configuration
├── azure-deploy.sh       # Azure deployment script
└── README.md             # This file
```

### Dependencies

- **express**: HTTP server framework
- **socket.io**: Real-time bidirectional communication
- **cors**: Cross-Origin Resource Sharing middleware
- **dotenv**: Environment variable management

### Development Tools

- **nodemon**: Auto-reload during development (dev dependency)
