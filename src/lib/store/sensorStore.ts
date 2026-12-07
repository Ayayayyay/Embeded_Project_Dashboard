import { create } from 'zustand';
import { SensorReading, ConnectionStatus, TelemetryLogEntry, SystemStats } from '../types/types';
import { MAX_HISTORY_POINTS, MAX_TELEMETRY_LOGS } from '../constants/sensor.constants';

interface SensorStoreState {
  currentReading: SensorReading | null;
  rawPayload: Record<string, any> | null;
  history: SensorReading[];
  connectionStatus: ConnectionStatus;
  firebaseError: string | null;
  lastUpdated: string | null;
  telemetryLogs: TelemetryLogEntry[];
  stats: SystemStats;
  isPaused: boolean;

  // Actions
  addReadingFromNode: (data: any) => void;
  setConnectionStatus: (status: ConnectionStatus, error?: string | null) => void;
  addTelemetryLog: (rawText: string, type?: 'info' | 'data' | 'error') => void;
  clearLogs: () => void;
  clearHistory: () => void;
  togglePause: () => void;
  resetStats: () => void;
}

const initialStats: SystemStats = {
  totalReadings: 0,
  uptimeSeconds: 0,
  lastMotionTime: null,
  avgTemperature: 0,
  avgHumidity: 0,
  maxTemperature: 0,
  minTemperature: 100,
};

export const useSensorStore = create<SensorStoreState>((set) => ({
  currentReading: null,
  rawPayload: null,
  history: [],
  connectionStatus: 'CONNECTING',
  firebaseError: null,
  lastUpdated: null,
  telemetryLogs: [
    {
      id: 'init-1',
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
      rawText: 'Firebase RTDB initialized. Listening for telemetry...',
      type: 'info',
    },
  ],
  stats: initialStats,
  isPaused: false,

  addReadingFromNode: (data: any) =>
    set((state) => {
      const now = new Date().toLocaleTimeString('en-US', { hour12: false });
      const rawObject: Record<string, any> =
        typeof data === 'object' && data !== null ? data : { value: data };

      // Safe extraction for standard sensors (with fallbacks if node sends different schema)
      const isDetected = rawObject.pir === 1 || rawObject.pir === 'DETECTED';
      const pirState = isDetected ? 'DETECTED' : 'CLEAR';
      const ldrRaw = typeof rawObject.ldr_raw === 'number' ? rawObject.ldr_raw : 0;
      const lightPercent = typeof rawObject.ldr_percent === 'number' ? rawObject.ldr_percent : 0;
      const temperature = typeof rawObject.temp === 'number' ? rawObject.temp : 0;
      const humidity = typeof rawObject.hum === 'number' ? rawObject.hum : 0;
      const hasDhtError = isNaN(temperature) || isNaN(humidity);

      const reading: SensorReading = {
        timestamp: now,
        raw: rawObject,
        pir: pirState,
        ldrRaw,
        lightPercent,
        temperature,
        humidity,
        hasDhtError,
      };

      // Format dynamic log text covering all received keys
      const keys = Object.keys(rawObject);
      const dynamicSummary = keys
        .map((k) => `${k}: ${typeof rawObject[k] === 'object' ? JSON.stringify(rawObject[k]) : rawObject[k]}`)
        .join(' | ');
      const logText = `[Telemetry] ${dynamicSummary || 'Empty packet'}`;

      const newLogEntry: TelemetryLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: now,
        rawText: logText,
        type: 'data',
      };

      const updatedLogs = [newLogEntry, ...state.telemetryLogs].slice(0, MAX_TELEMETRY_LOGS);

      if (state.isPaused) {
        return {
          currentReading: reading,
          rawPayload: rawObject,
          connectionStatus: 'CONNECTED',
          lastUpdated: now,
          firebaseError: null,
          telemetryLogs: updatedLogs,
        };
      }

      const newHistory = [...state.history, reading].slice(-MAX_HISTORY_POINTS);
      const newTotal = state.stats.totalReadings + 1;

      // Running averages & min/max
      const newAvgTemp =
        state.stats.totalReadings === 0
          ? reading.temperature
          : +(
              (state.stats.avgTemperature * state.stats.totalReadings + reading.temperature) /
              newTotal
            ).toFixed(2);

      const newAvgHum =
        state.stats.totalReadings === 0
          ? reading.humidity
          : +(
              (state.stats.avgHumidity * state.stats.totalReadings + reading.humidity) /
              newTotal
            ).toFixed(2);

      const newMaxTemp =
        state.stats.totalReadings === 0
          ? reading.temperature
          : Math.max(state.stats.maxTemperature, reading.temperature);

      const newMinTemp =
        state.stats.totalReadings === 0
          ? reading.temperature
          : Math.min(state.stats.minTemperature, reading.temperature);

      const lastMotion = isDetected ? reading.timestamp : state.stats.lastMotionTime;

      return {
        currentReading: reading,
        rawPayload: rawObject,
        history: newHistory,
        connectionStatus: 'CONNECTED',
        lastUpdated: now,
        firebaseError: null,
        telemetryLogs: updatedLogs,
        stats: {
          ...state.stats,
          totalReadings: newTotal,
          lastMotionTime: lastMotion,
          avgTemperature: newAvgTemp,
          avgHumidity: newAvgHum,
          maxTemperature: newMaxTemp,
          minTemperature: newMinTemp,
        },
      };
    }),

  setConnectionStatus: (status, error = null) =>
    set({
      connectionStatus: status,
      firebaseError: error,
    }),

  addTelemetryLog: (rawText, type = 'data') =>
    set((state) => {
      const entry: TelemetryLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
        rawText,
        type,
      };
      return {
        telemetryLogs: [entry, ...state.telemetryLogs].slice(0, MAX_TELEMETRY_LOGS),
      };
    }),

  clearLogs: () => set({ telemetryLogs: [] }),

  clearHistory: () => set({ history: [] }),

  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  resetStats: () => set({ stats: initialStats, history: [] }),
}));
