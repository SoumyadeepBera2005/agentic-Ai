import { io } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export const getSocket = () => {
  if (!socket && typeof window !== 'undefined') {
    socket = io(SOCKET_URL, {
      autoConnect: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    socket.on('connect', () => {
      console.log('[SocketClient] Connected to server socket ID:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('[SocketClient] Disconnected from server socket');
    });
  }
  return socket;
};
