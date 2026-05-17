const Room = require('../models/Room');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const activeRooms = new Map();

const authenticateSocket = async (socket) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return null;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('username _id');
    return user;
  } catch {
    return null;
  }
};

const setupRoomSocket = (io) => {
  io.on('connection', async (socket) => {
    const user = await authenticateSocket(socket);
    if (!user) {
      socket.emit('error', { message: 'Authentication required' });
      socket.disconnect();
      return;
    }

    socket.userId = user._id.toString();
    socket.username = user.username;

    socket.on('join-room', async ({ roomCode }) => {
      try {
        const room = await Room.findOne({ roomCode: roomCode.toUpperCase(), isActive: true });
        if (!room) {
          socket.emit('room-error', { message: 'Room not found or inactive' });
          return;
        }

        socket.join(roomCode);

        if (!activeRooms.has(roomCode)) {
          activeRooms.set(roomCode, new Map());
        }
        activeRooms.get(roomCode).set(socket.id, {
          userId: socket.userId,
          username: socket.username,
          socketId: socket.id,
        });

        socket.emit('room-joined', {
          roomCode,
          editorContent: room.editorContent,
          language: room.language,
        });

        const participants = Array.from(activeRooms.get(roomCode).values());
        io.to(roomCode).emit('room-users-update', { participants });
      } catch (err) {
        socket.emit('room-error', { message: err.message });
      }
    });

    socket.on('code-change', async ({ roomCode, content }) => {
      socket.to(roomCode).emit('code-sync', { content, from: socket.username });

      try {
        await Room.findOneAndUpdate(
          { roomCode: roomCode.toUpperCase() },
          { editorContent: content },
          { new: true }
        );
      } catch (err) {
        console.error('Failed to persist room content:', err.message);
      }
    });

    socket.on('language-change', ({ roomCode, language }) => {
      socket.to(roomCode).emit('language-sync', { language, from: socket.username });
      Room.findOneAndUpdate({ roomCode: roomCode.toUpperCase() }, { language }).catch(console.error);
    });

    socket.on('cursor-change', ({ roomCode, position }) => {
      socket.to(roomCode).emit('cursor-sync', {
        position,
        username: socket.username,
        socketId: socket.id,
      });
    });

    socket.on('leave-room', ({ roomCode }) => {
      handleLeaveRoom(io, socket, roomCode);
    });

    socket.on('disconnecting', () => {
      socket.rooms.forEach((roomCode) => {
        if (roomCode !== socket.id) {
          handleLeaveRoom(io, socket, roomCode);
        }
      });
    });
  });
};

const handleLeaveRoom = (io, socket, roomCode) => {
  socket.leave(roomCode);
  if (activeRooms.has(roomCode)) {
    activeRooms.get(roomCode).delete(socket.id);
    if (activeRooms.get(roomCode).size === 0) {
      activeRooms.delete(roomCode);
    } else {
      const participants = Array.from(activeRooms.get(roomCode).values());
      io.to(roomCode).emit('room-users-update', { participants });
    }
  }
};

module.exports = setupRoomSocket;
