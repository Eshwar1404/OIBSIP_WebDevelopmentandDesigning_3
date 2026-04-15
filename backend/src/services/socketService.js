let io;

const initSocket = (server) => {
  const { Server } = require('socket.io');
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    socket.on('join_user_room', (userId) => {
      socket.join(`user:${userId}`);
    });

    socket.on('join_admin_room', () => {
      socket.join('admins');
    });
  });

  return io;
};

const emitOrderUpdate = (order) => {
  if (!io) return;
  io.to(`user:${order.userId.toString()}`).emit('order_status_updated', order);
  io.to('admins').emit('admin_order_updated', order);
};

module.exports = { initSocket, emitOrderUpdate };
