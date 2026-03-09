import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

export function useSocket() {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [steps, setSteps] = useState([]);
  const [currentScreenshot, setCurrentScreenshot] = useState(null);
  const [currentUrl, setCurrentUrl] = useState('');
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  const [taskName, setTaskName] = useState('');

  useEffect(() => {
    const socket = io('http://localhost:3001');
    socketRef.current = socket;

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    socket.on('task_started', (data) => {
      setIsRunning(true);
      setTaskName(data.task);
      setSummary(null);
      setError(null);
    });

    socket.on('step', (step) => {
      setSteps((prev) => {
        // Update existing step if running -> completed, or add new
        const existingIdx = prev.findIndex(
          (s) => s.type === step.type && s.description === step.description && s.status === 'running'
        );
        if (existingIdx >= 0 && step.status !== 'running') {
          const updated = [...prev];
          updated[existingIdx] = step;
          return updated;
        }
        if (step.status === 'running') {
          return [...prev, step];
        }
        // completed step without matching running step
        return [...prev, step];
      });

      if (step.screenshot) {
        setCurrentScreenshot(step.screenshot);
      }
      if (step.url) {
        setCurrentUrl(step.url);
      }
    });

    socket.on('task_done', (data) => {
      setIsRunning(false);
      setSummary(data.summary);
    });

    socket.on('error', (data) => {
      setIsRunning(false);
      setError(data.message);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const startTask = useCallback((task) => {
    if (socketRef.current) {
      setSteps([]);
      setCurrentScreenshot(null);
      setCurrentUrl('');
      setSummary(null);
      setError(null);
      socketRef.current.emit('start_task', { task });
    }
  }, []);

  const stopTask = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.emit('stop_task');
    }
  }, []);

  return {
    isConnected,
    isRunning,
    steps,
    currentScreenshot,
    currentUrl,
    summary,
    error,
    taskName,
    startTask,
    stopTask,
  };
}
