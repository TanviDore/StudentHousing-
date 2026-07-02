'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

interface SocketContextType {
  socket: Socket | null;
  onlineUsers: string[];
  notifications: any[];
  clearNotifications: () => void;
  triggerNotification: (targetUserId: string, type: string, title: string, message: string) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    // Only connect if the user is authenticated
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const socketInstance = io('http://localhost:5000');

    socketInstance.on('connect', () => {
      // console.log('Socket connected on client:', socketInstance.id);
      socketInstance.emit('register_user', user.id);
    });

    socketInstance.on('online_users_list', (users: string[]) => {
      setOnlineUsers(users);
    });

    socketInstance.on('notification', (notif: any) => {
      setNotifications((prev) => [notif, ...prev]);
      
      // Also trigger a simple HTML5 browser notification if enabled
      if (Notification.permission === 'granted') {
        new Notification(notif.title, { body: notif.message });
      }
    });

    setSocket(socketInstance);

    // Request notification permissions
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }

    return () => {
      socketInstance.disconnect();
    };
  }, [user]);

  const clearNotifications = () => {
    setNotifications([]);
  };

  const triggerNotification = (targetUserId: string, type: string, title: string, message: string) => {
    if (socket) {
      socket.emit('send_notification', {
        targetUserId,
        type,
        title,
        message,
      });
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUsers,
        notifications,
        clearNotifications,
        triggerNotification,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
