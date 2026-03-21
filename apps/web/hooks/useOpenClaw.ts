'use client';

import { useEffect, useState, useCallback } from 'react';
import { OpenClawAgent, OpenClawSession, OpenClawTask, OpenClawEvent } from '@/types/openclaw';

interface OpenClawData {
  agents: OpenClawAgent[];
  sessions: OpenClawSession[];
  tasks: OpenClawTask[];
  loading: boolean;
  error: string | null;
  lastUpdate: Date | null;
}

export function useOpenClawRealtime(pollInterval = 10000) {
  const [data, setData] = useState<OpenClawData>({
    agents: [],
    sessions: [],
    tasks: [],
    loading: true,
    error: null,
    lastUpdate: null,
  });
  
  const [wsConnected, setWsConnected] = useState(false);

  // Fetch data from API
  const fetchData = useCallback(async () => {
    try {
      const [agentsRes, sessionsRes, tasksRes] = await Promise.all([
        fetch('/api/openclaw?resource=agents'),
        fetch('/api/openclaw?resource=sessions'),
        fetch('/api/openclaw?resource=tasks'),
      ]);
      
      if (!agentsRes.ok || !sessionsRes.ok || !tasksRes.ok) {
        throw new Error('Failed to fetch data');
      }
      
      const [{ agents }, { sessions }, { tasks }] = await Promise.all([
        agentsRes.json(),
        sessionsRes.json(),
        tasksRes.json(),
      ]);
      
      setData(prev => ({
        ...prev,
        agents,
        sessions,
        tasks,
        loading: false,
        error: null,
        lastUpdate: new Date(),
      }));
    } catch (error) {
      console.error('Failed to fetch OpenClaw data:', error);
      setData(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to connect to OpenClaw gateway',
      }));
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Polling fallback (when WebSocket not available)
  useEffect(() => {
    const interval = setInterval(fetchData, pollInterval);
    return () => clearInterval(interval);
  }, [fetchData, pollInterval]);

  // WebSocket for real-time updates (if gateway supports it)
  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_OPENCLAW_GATEWAY_URL?.replace('http', 'ws') || 'ws://127.0.0.1:52341';
    
    let ws: WebSocket | null = null;
    let reconnectTimer: NodeJS.Timeout;
    
    const connect = () => {
      try {
        ws = new WebSocket(wsUrl);
        
        ws.onopen = () => {
          console.log('OpenClaw WebSocket connected');
          setWsConnected(true);
          
          // Subscribe to events
          ws?.send(JSON.stringify({
            type: 'subscribe',
            channels: ['agents', 'sessions']
          }));
        };
        
        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data) as OpenClawEvent;
            
            // Trigger refresh on relevant events
            if (['agent_status', 'session_update', 'task_complete'].includes(message.type)) {
              fetchData();
            }
          } catch {
            // Non-JSON message, ignore
          }
        };
        
        ws.onclose = () => {
          console.log('OpenClaw WebSocket disconnected');
          setWsConnected(false);
          reconnectTimer = setTimeout(connect, 5000);
        };
        
        ws.onerror = (event) => {
          console.error('WebSocket error:', event.type);
          setWsConnected(false);
        };
      } catch {
        // WebSocket not available, use polling
        setWsConnected(false);
      }
    };
    
    connect();
    
    return () => {
      clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, [fetchData]);

  // Manual refresh function
  const refresh = useCallback(() => {
    setData(prev => ({ ...prev, loading: true }));
    fetchData();
  }, [fetchData]);

  // Spawn agent function
  const spawnAgent = useCallback(async (agentId: string, prompt: string) => {
    try {
      const response = await fetch('/api/openclaw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'spawn', agentId, prompt }),
      });
      
      if (!response.ok) throw new Error('Failed to spawn agent');
      
      // Refresh data after spawning
      setTimeout(fetchData, 1000);
      
      return await response.json();
    } catch (error) {
      console.error('Failed to spawn agent:', error);
      throw error;
    }
  }, [fetchData]);

  return {
    ...data,
    wsConnected,
    refresh,
    spawnAgent,
  };
}
