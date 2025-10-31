# Online Multiplayer Setup

## Environment Variables Required

Create a `.env.local` file in the root directory with the following variables:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/chainreaction

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Socket.io
SOCKET_PORT=3001
```

## MongoDB Setup

1. Install MongoDB locally or use MongoDB Atlas
2. Create a database named `chainreaction`
3. The collections will be created automatically when the app runs

## Installation Steps

1. Install dependencies:

```bash
npm install uuid @types/uuid
```

2. Set up environment variables (see above)

3. Start the development server:

```bash
npm run dev
```

## Features Implemented

- ✅ Room creation with 6-digit codes
- ✅ Player joining/leaving rooms
- ✅ Real-time game state synchronization
- ✅ Move validation on server-side
- ✅ AI bot replacement for disconnected players (1-minute timeout)
- ✅ Game start/stop functionality
- ✅ Player connection status tracking

## Next Steps

1. Create the frontend components for online multiplayer
2. Implement the Socket.io client connection
3. Add the online game lobby
4. Test the complete flow
