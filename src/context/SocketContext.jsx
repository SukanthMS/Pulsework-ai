import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';

const apiBase = import.meta.env.VITE_API_URL || '';
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (/^https?:\/\//.test(apiBase) ? apiBase.replace(/\/api\/?$/, '') : '');

const SocketContext = createContext(null);

// Manages the authenticated Socket.io connection, activity feed, and notification chat
export function SocketProvider({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const socketRef = useRef(null);
  const currentPathRef = useRef(location.pathname);

  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestNotification, setLatestNotification] = useState(null);

  useEffect(() => {
    currentPathRef.current = location.pathname;
    if (location.pathname === '/activity') {
      setUnreadCount(0);
      setLatestNotification(null);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setIsConnected(false);
      setOnlineUsers([]);
      setActivities([]);
      setChatMessages([]);
      setUnreadCount(0);
      setLatestNotification(null);
      return undefined;
    }

    let isCancelled = false;

    async function loadInitialFeed() {
      try {
        const data = await apiRequest('/activity');
        if (isCancelled) return;
        const items = data.items || [];
        setActivities(items.filter((item) => item.type === 'activity'));
        setChatMessages(items.filter((item) => item.type === 'chat'));
      } catch {
        // Keep initial lists empty if history fetch fails
      }
    }

    loadInitialFeed();

    if (!SOCKET_URL) {
      return () => {
        isCancelled = true;
        setIsConnected(false);
      };
    }

    const socket = io(SOCKET_URL, {
      withCredentials: true,
    });
    socketRef.current = socket;

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));
    socket.on('connect_error', () => setIsConnected(false));

    socket.on('workspace:online', (users) => {
      setOnlineUsers(Array.isArray(users) ? users : []);
    });

    socket.on('workspace:activity', (item) => {
      setActivities((prev) => [...prev, item].slice(-60));
      if (currentPathRef.current !== '/activity') {
        setUnreadCount((count) => count + 1);
        setLatestNotification(item);
      }
    });

    socket.on('chat:message', (item) => {
      setChatMessages((prev) => [...prev, item].slice(-60));
      if (currentPathRef.current !== '/activity') {
        setUnreadCount((count) => count + 1);
        setLatestNotification(item);
      }
    });

    return () => {
      isCancelled = true;
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [user]);

  function sendChatMessage(text) {
    return new Promise((resolve, reject) => {
      const socket = socketRef.current;
      if (!socket || !socket.connected) {
        reject(new Error('Live connection is offline.'));
        return;
      }

      socket.emit('chat:send', { text }, (ack) => {
        if (!ack?.ok) {
          reject(new Error(ack?.message || 'Could not send message.'));
          return;
        }
        resolve(ack.item);
      });
    });
  }

  function clearNotification() {
    setLatestNotification(null);
  }

  return (
    <SocketContext.Provider
      value={{
        isConnected,
        onlineUsers,
        activities,
        chatMessages,
        unreadCount,
        latestNotification,
        clearNotification,
        sendChatMessage,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
