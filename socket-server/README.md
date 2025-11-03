# Socket Server

Real-time game server for Chain Reaction multiplayer game using Socket.IO.

## Features

- Real-time game state synchronization
- Room-based multiplayer support
- Voice chat signaling (WebRTC)
- Bot player support
- Game state management

## Local Development

### Prerequisites

- Node.js 20+
- npm

### Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file:
   ```env
   SOCKET_PORT=3001
   CLIENT_URL=http://localhost:3003
   ```

3. Start the server:
   ```bash
   npm start
   ```

   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

## Docker Deployment

### Build Docker Image

```bash
docker build -t socket-server:latest .
```

### Run Docker Container

```bash
docker run -p 3001:3001 \
  -e SOCKET_PORT=3001 \
  -e CLIENT_URL=https://your-nextjs-app.com \
  socket-server:latest
```

## Azure Container Apps Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy

1. Update configuration in `azure-deploy.sh`
2. Run the deployment script:
   ```bash
   ./azure-deploy.sh
   ```

## Environment Variables

- `SOCKET_PORT`: Port the server listens on (default: 3001)
- `CLIENT_URL`: URL of your Next.js application for CORS configuration

## API Endpoints

- `GET /health`: Health check endpoint

## Socket.IO Events

### Client → Server
- `JOIN_ROOM`: Join a game room
- `LEAVE_ROOM`: Leave a game room
- `START_GAME`: Start a game in a room
- `MAKE_MOVE`: Make a move in the game
- `VOICE_JOIN`: Join voice chat
- `VOICE_OFFER`: Send WebRTC offer
- `VOICE_ANSWER`: Send WebRTC answer
- `VOICE_ICE_CANDIDATE`: Send ICE candidate
- `VOICE_MUTE_TOGGLE`: Toggle mute status
- `VOICE_LEAVE`: Leave voice chat

### Server → Client
- `PLAYER_CONNECTED`: Player joined the room
- `PLAYER_DISCONNECTED`: Player left the room
- `GAME_STARTED`: Game has started
- `GAME_STATE_UPDATED`: Game state updated
- `MOVE_VALIDATED`: Move validation result
- `ERROR`: Error occurred
- `ROOM_LEFT`: Successfully left room
- `VOICE_PEER_JOINED`: Peer joined voice chat
- `VOICE_PEER_LEFT`: Peer left voice chat
- `VOICE_OFFER`: WebRTC offer received
- `VOICE_ANSWER`: WebRTC answer received
- `VOICE_ICE_CANDIDATE`: ICE candidate received
- `VOICE_MUTE_TOGGLE`: Mute status changed

## License

ISC


