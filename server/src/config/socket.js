const setupSocket = (io) => {
  // Track online users
  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // User joins their personal room
    socket.on('join', (userId) => {
      socket.join(`user_${userId}`);
      onlineUsers.set(userId, socket.id);
      io.emit('users:online', Array.from(onlineUsers.keys()));
      console.log(`👤 User ${userId} joined`);
    });

    // Join project room for realtime collaboration
    socket.on('join:project', (projectId) => {
      socket.join(`project_${projectId}`);
      console.log(`📁 Socket joined project_${projectId}`);
    });

    socket.on('leave:project', (projectId) => {
      socket.leave(`project_${projectId}`);
    });

    socket.on('disconnect', () => {
      // Remove from online users
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId);
          break;
        }
      }
      io.emit('users:online', Array.from(onlineUsers.keys()));
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = setupSocket;
