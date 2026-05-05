import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import api from '../api';

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export function useSocket(workspaceId) {
  const [logs, setLogs] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!workspaceId) return;

    // Fetch initial logs
    const fetchLogs = async () => {
      try {
        const { data } = await api.get(`/workspaces/${workspaceId}/logs?limit=50`);
        setLogs(data.logs || []);
      } catch (error) {
        console.error('Failed to fetch initial logs', error);
      }
    };
    fetchLogs();

    socketRef.current = io(SOCKET_URL, {
      withCredentials: true,
    });

    socketRef.current.on('connect', () => {
      console.log('Connected to socket server');
      socketRef.current.emit('join-workspace', workspaceId);
    });

    socketRef.current.on('new-log', (newLog) => {
      setLogs((prevLogs) => {
        // Prevent duplicates based on log ID
        if (prevLogs.some((l) => l.id === newLog.id)) {
          return prevLogs;
        }
        return [newLog, ...prevLogs];
      });
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave-workspace', workspaceId);
        socketRef.current.disconnect();
      }
    };
  }, [workspaceId]);

  const clearLogs = async () => {
    try {
      await api.delete(`/workspaces/${workspaceId}/logs`);
      setLogs([]);
    } catch (error) {
      console.error('Failed to clear logs in database', error);
      setLogs([]); // Still clear UI
    }
  };

  return { logs, setLogs, clearLogs };
}
