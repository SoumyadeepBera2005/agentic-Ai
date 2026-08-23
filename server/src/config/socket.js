const { Server } = require('socket.io');
const env = require('./env');

let io = null;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: env.CLIENT_URL,
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    socket.on('join_execution', (executionId) => {
      socket.join(`execution_${executionId}`);
      console.log(`[Socket] Client ${socket.id} joined room execution_${executionId}`);
    });

    socket.on('leave_execution', (executionId) => {
      socket.leave(`execution_${executionId}`);
      console.log(`[Socket] Client ${socket.id} left room execution_${executionId}`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    console.warn('[Socket] Warning: Socket.io not initialized yet');
  }
  return io;
};

const emitExecutionEvent = (executionId, data) => {
  if (io) {
    io.to(`execution_${executionId}`).emit('execution_event', data);
    io.emit('global_execution_event', data); // Broadcast globally for dashboard monitoring
  }
};

const emitNotification = (userId, notification) => {
  if (io) {
    io.emit(`notification_${userId}`, notification);
  }
};

module.exports = { initSocket, getIO, emitExecutionEvent, emitNotification };
