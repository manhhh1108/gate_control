import axios from 'axios';

import {
  mockAccessLogs,
  mockCommands,
  mockDevices,
  mockSettings,
  mockSummary,
} from '../data/mockData.js';

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const client = axios.create({
  baseURL: apiBaseUrl,
  timeout: 2500,
});

const commandFallbackMap = {
  open: 'OPEN_GATE',
  close: 'CLOSE_GATE',
  reset: 'RESET_SYSTEM',
  'test-sound': 'TEST_SOUND',
  'test-lcd': 'TEST_LCD',
  'test-servo': 'TEST_SERVO',
};

async function withFallback(request, fallbackValue) {
  try {
    const response = await request();
    return response.data;
  } catch {
    return fallbackValue;
  }
}

export const api = {
  baseUrl: apiBaseUrl,
  websocketUrl: apiBaseUrl.replace(/^http/, 'ws') + '/ws/dashboard',

  getDashboardSummary() {
    return withFallback(() => client.get('/api/dashboard/summary'), mockSummary);
  },

  getDevices() {
    return withFallback(() => client.get('/api/devices'), mockDevices);
  },

  getAccessLogs(params = {}) {
    return withFallback(() => client.get('/api/access-logs', { params }), {
      items: mockAccessLogs,
      total: mockAccessLogs.length,
      page: params.page || 1,
      page_size: params.page_size || 10,
      pages: 1,
    });
  },

  getCommands(gateId = 1) {
    return withFallback(() => client.get(`/api/gates/${gateId}/commands`), mockCommands);
  },

  async createCommand(gateId, route, payload = {}) {
    return withFallback(
      () => client.post(`/api/gates/${gateId}/commands/${route}`, { payload }),
      {
        id: Date.now(),
        gate_id: gateId,
        command: commandFallbackMap[route] || route.toUpperCase().replaceAll('-', '_'),
        status: 'PENDING',
        source: 'WEB_MANUAL',
        payload,
        response_message: 'Mock command queued',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        executed_at: null,
      },
    );
  },

  getSettings() {
    return withFallback(() => client.get('/api/settings'), mockSettings);
  },

  updateSettings(gateId, payload) {
    return withFallback(() => client.put(`/api/gates/${gateId}/settings`, payload), {
      ...mockSettings,
      ...payload,
    });
  },
};
