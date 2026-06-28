// hooks/useSocket.js
import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';

let socketSingleton = null;
let currentUrl = null;
let connectionLogs = [];

export const getSocket = (token, backendUrl) => {
  // Only create new socket if URL changed or no socket exists
  if (!socketSingleton || (backendUrl && currentUrl !== backendUrl)) {
    // Close existing socket if exists
    if (socketSingleton) {
      console.log('Closing existing socket connection...');
      socketSingleton.disconnect();
      socketSingleton = null;
    }

    if (!backendUrl) {
      console.error('No backend URL provided for socket connection');
      return null;
    }

    currentUrl = backendUrl;
    
    const sessionExisting = sessionStorage.getItem('currentSessionId');
    const sessionId = sessionExisting || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    if (!sessionExisting) sessionStorage.setItem('currentSessionId', sessionId);

    
    
    // Clear previous logs
    connectionLogs = [];
    const log = (msg) => {
      const timestamp = new Date().toISOString();
      console.log(`[${timestamp}] ${msg}`);
      connectionLogs.push(`[${timestamp}] ${msg}`);
    };

    try {
      socketSingleton = io(backendUrl, {
        query: {
          sessionId,
          isReconnect: !!sessionExisting,
          token: token || '',
          userId: 'to-be-set-later' // We'll update this when we have userId
        },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 20000,
        forceNew: true,
        withCredentials: true,
        autoConnect: true,
        path: '/socket.io/', // Make sure this matches your server
        extraHeaders: token ? {
          Authorization: `Bearer ${token}`
        } : {},
      });

      // Debug event listeners
      

      socketSingleton.on('connect_error', (error) => {
        log('❌ Socket connection error: ' + error.message);
        console.error('Connection error details:', {
          message: error.message,
          description: error.description,
          context: error.context,
          type: error.type,
          error
        });
      });

      socketSingleton.on('disconnect', (reason) => {
        log('⚠️ Socket disconnected. Reason: ' + reason);
        console.log('Disconnect reason:', reason);
      });

      socketSingleton.on('error', (error) => {
        log('💥 Socket error: ' + error);
        console.error('Socket error:', error);
      });

      socketSingleton.on('reconnect', (attemptNumber) => {
        log('🔄 Reconnected on attempt: ' + attemptNumber);
      });

      socketSingleton.on('reconnect_attempt', (attemptNumber) => {
        log('🔄 Reconnection attempt: ' + attemptNumber);
      });

      socketSingleton.on('reconnect_error', (error) => {
        log('❌ Reconnection error: ' + error.message);
      });

      socketSingleton.on('reconnect_failed', () => {
        log('💥 Reconnection failed');
      });

      socketSingleton.on('ping', () => {
        log('📡 Ping received');
      });

      socketSingleton.on('pong', (latency) => {
        log('📡 Pong received, latency: ' + latency + 'ms');
      });

      // Listen to all events for debugging
      socketSingleton.onAny((event, ...args) => {
        if (!event.includes('connect') && !event.includes('disconnect')) {
          
        }
      });

      

    } catch (error) {
      console.error('💥 Failed to create socket:', error);
      log('💥 Failed to create socket: ' + error.message);
      return null;
    }
  } else {
    
  }
  
  // Update token if changed
  if (token && socketSingleton && socketSingleton.token !== token) {
    
    socketSingleton.token = token;
    socketSingleton.io.opts.query.token = token;
    if (socketSingleton.io.opts.extraHeaders) {
      socketSingleton.io.opts.extraHeaders.Authorization = `Bearer ${token}`;
    }
  }
  
  // Try to connect if not connected
  if (socketSingleton && !socketSingleton.connected) {
    
    setTimeout(() => {
      if (socketSingleton && !socketSingleton.connected) {
        
        socketSingleton.connect();
      }
    }, 100);
  } else if (socketSingleton && socketSingleton.connected) {
    
  }
  
  return socketSingleton;
};

// Helper hook for listening to events
export function useSocketListener(eventName, handler, dependencies = []) {
  useEffect(() => {
    const socket = socketSingleton;
    if (!socket || !handler) return;

    
    const wrappedHandler = (...args) => {
      
      handler(...args);
    };
    
    socket.on(eventName, wrappedHandler);

    return () => {
      console.log(`🧹 Cleaning up listener for: ${eventName}`);
      socket.off(eventName, wrappedHandler);
    };
  }, [eventName, handler, ...dependencies]);
}

// Hook to get socket connection status
export function useSocketStatus() {
  const [status, setStatus] = useState({
    connected: false,
    connecting: false,
    error: null,
    socketId: null,
    transport: null
  });

  useEffect(() => {
    if (!socketSingleton) return;

    const handleConnect = () => {
      
      setStatus({
        connected: true,
        connecting: false,
        error: null,
        socketId: socketSingleton.id,
        transport: socketSingleton.io.engine?.transport?.name || 'unknown'
      });
    };

    const handleDisconnect = () => {
      console.log('🎯 useSocketStatus: Disconnected');
      setStatus(prev => ({
        ...prev,
        connected: false,
        socketId: null
      }));
    };

    const handleConnecting = () => {
      console.log('🎯 useSocketStatus: Connecting...');
      setStatus(prev => ({
        ...prev,
        connecting: true,
        connected: false
      }));
    };

    const handleConnectError = (error) => {
      console.log('🎯 useSocketStatus: Connection error', error);
      setStatus(prev => ({
        ...prev,
        connected: false,
        connecting: false,
        error: error.message
      }));
    };

    // Set initial state
    setStatus({
      connected: socketSingleton.connected,
      connecting: false,
      error: null,
      socketId: socketSingleton.id || null,
      transport: socketSingleton.io.engine?.transport?.name || null
    });

    socketSingleton.on('connect', handleConnect);
    socketSingleton.on('disconnect', handleDisconnect);
    socketSingleton.on('connecting', handleConnecting);
    socketSingleton.on('connect_error', handleConnectError);

    return () => {
      socketSingleton.off('connect', handleConnect);
      socketSingleton.off('disconnect', handleDisconnect);
      socketSingleton.off('connecting', handleConnecting);
      socketSingleton.off('connect_error', handleConnectError);
    };
  }, []);

  return status;
}

// Get connection logs for debugging
export const getConnectionLogs = () => [...connectionLogs];

// Clean up socket
export const cleanupSocket = () => {
  if (socketSingleton) {
    console.log('🧹 Cleaning up socket connection');
    socketSingleton.disconnect();
    socketSingleton = null;
    currentUrl = null;
  }
};