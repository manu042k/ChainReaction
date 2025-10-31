import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server } from 'socket.io';
import { getDb } from './src/lib/mongodb.ts';
import { GameRoom, OnlinePlayer } from './src/types/online.ts';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = process.env.PORT || 3003;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  const io = new Server(httpServer, {
    cors: {
      origin: ["http://localhost:3000", "http://localhost:3003"],
      methods: ["GET", "POST"]
    }
  });

  // Socket.io event handlers
  io.on('connection', (socket) => {
    // Join room
    socket.on('JOIN_ROOM', async (data) => {
      try {
        const { roomCode, userId, userName } = data;
        const db = await getDb();
        const roomsCollection = db.collection('rooms');

        const room = await roomsCollection.findOne({ roomCode });
        if (!room) {
          socket.emit('ERROR', { message: 'Room not found' });
          return;
        }

        // Check if game has started
        if (room.status === 'playing') {
          socket.emit('ERROR', { message: 'Game has already started' });
          return;
        }

        // Join socket room
        socket.join(roomCode);

        // Update player connection status
        await roomsCollection.updateOne(
          { roomCode, 'players.userId': userId },
          {
            $set: {
              'players.$.isConnected': true,
              'players.$.lastSeen': new Date(),
              updatedAt: new Date(),
            },
          }
        );

        const updatedRoom = await roomsCollection.findOne({ roomCode });
        if (updatedRoom) {
          const player = updatedRoom.players.find(
            (p) => p.userId === userId
          );
          if (player) {
            socket.emit('ROOM_JOINED', { room: updatedRoom, player });
            socket
              .to(roomCode)
              .emit('PLAYER_CONNECTED', { roomCode, player });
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

        const db = await getDb();
        const roomsCollection = db.collection('rooms');

        // Update player connection status
        await roomsCollection.updateOne(
          { roomCode, 'players.userId': userId },
          {
            $set: {
              'players.$.isConnected': false,
              'players.$.lastSeen': new Date(),
              updatedAt: new Date(),
            },
          }
        );

        socket.leave(roomCode);
        socket.emit('ROOM_LEFT', { roomCode, playerId: userId });
        socket.to(roomCode).emit('PLAYER_DISCONNECTED', { roomCode, playerId: userId });
      } catch (error) {
        console.error('Error leaving room:', error);
        socket.emit('ERROR', { message: 'Failed to leave room' });
      }
    });

    socket.on('disconnect', () => {
    });
  });

  httpServer.listen(port, (err) => {
    if (err) throw err;
  });
});

