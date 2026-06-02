import express from 'express';
import http from 'http';
import { Server } from 'socket.io';

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const activeRooms = {};

io.on('connection', (socket) => {
  console.log(`📡 Device node connected to data stream: ${socket.id}`);

  socket.on('join_room', ({ roomCode, role }) => {
    socket.join(roomCode);
    console.log(`🔑 Node [${socket.id}] authenticated for Room Channel [${roomCode}] as [${role}]`);

    if (!activeRooms[roomCode]) {
      activeRooms[roomCode] = { mon: null, re: null };
    }
    activeRooms[roomCode][role] = socket.id;

    // Fire synchronization trigger only when both nodes link into the same key room
    if (activeRooms[roomCode].mon && activeRooms[roomCode].re) {
      io.to(roomCode).emit('room_ready');
      console.log(`🚀 Pitch connection established for room code [${roomCode}]!`);
    }
  });

  socket.on('update_game', ({ roomCode, state }) => {
    // Relays positional matrices seamlessly between the laptop screens
    socket.to(roomCode).emit('sync_game_state', state);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Node detached: ${socket.id}`);
    for (const roomCode in activeRooms) {
      if (activeRooms[roomCode].mon === socket.id) activeRooms[roomCode].mon = null;
      if (activeRooms[roomCode].re === socket.id) activeRooms[roomCode].re = null;
    }
  });
});

server.listen(3001, () => {
  console.log("⚡ Nishtha Authoritative 1v1 Sync Server running on port 3001");
});