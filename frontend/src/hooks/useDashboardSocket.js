import { useEffect } from 'react';

import { api } from '../services/api.js';

export function useDashboardSocket(onEvent) {
  useEffect(() => {
    let socket;

    try {
      socket = new WebSocket(api.websocketUrl);
      socket.onmessage = (message) => {
        const parsed = JSON.parse(message.data);
        onEvent?.(parsed);
      };
    } catch {
      return undefined;
    }

    return () => {
      if (socket?.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [onEvent]);
}
