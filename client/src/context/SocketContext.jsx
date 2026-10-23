import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { profile } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const s = io('/', { autoConnect: true });
    setSocket(s);
    return () => s.disconnect();
  }, []);

  useEffect(() => {
    if (socket && profile) socket.emit('join', profile._id);
  }, [socket, profile]);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);
