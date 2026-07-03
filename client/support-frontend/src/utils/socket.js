import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL;

console.log("API_URL =", API_URL);
// Singleton socket instance — shared across the entire app.
// This ensures only ONE WebSocket connection is ever created.
const socket = io(API_URL, {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
});

/**
 * Safely emit 'register_user' once the socket is connected.
 * If the socket is already connected it fires immediately;
 * otherwise it waits for the 'connect' event.
 * Call this from GlobalSocketListener on mount AND on every reconnect.
 */
export const registerUserSocket = (userId) => {
  if (!userId) return;

  const doRegister = () => {
    socket.emit('register_user', userId);
    console.log('[Socket] Registered user:', userId, '→ socket:', socket.id);
  };

  if (socket.connected) {
    doRegister();
  } else {
    socket.once('connect', doRegister);
  }
};

export default socket;
