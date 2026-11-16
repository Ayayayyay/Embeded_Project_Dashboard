import { create } from 'zustand';
import { SensorReading, ConnectionMode, SerialLogEntry, SystemStats } from '../types/types';
import { MAX_HISTORY_POINTS, MAX_SERIAL_LOGS } from '../constants/sensor.constants';

interface SensorStoreState {
  currentReading: SensorReading | null;
  history: SensorReading[];
  connectionMode: ConnectionMode;
  serialLogs: SerialLogEntry[];
  stats: SystemStats;
  isPaused: boolean;

  // Actions
  addReading: (reading: SensorReading) => void;
  setConnectionMode: (mode: ConnectionMode) => void;
  addSerialLog: (rawText: string, type?: 'info' | 'data' | 'error') => void;
  clearLogs: () => void;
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
  history: [],
  connectionMode: 'SIMULATOR', // Default to active simulator so dashboard works out-of-the-box!
  serialLogs: [
    {
      id: 'init-1',
      timestamp: new Date().toLocaleTimeString(),
      rawText: 'System Initialized: Reading PIR, LDR, and DHT11...',
      type: 'info',
    },
    {
      id: 'init-2',
      timestamp: new Date().toLocaleTimeString(),
      rawText: '--------------------------------------------------',
      type: 'info',
    },
  ],
  stats: initialStats,
  isPaused: false,

  addReading: (reading) =>
    set((state) => {
      if (state.isPaused) return state;

      const newHistory = [...state.history, reading].slice(-MAX_HISTORY_POINTS);
      const newTotal = state.stats.totalReadings + 1;

      // Running averages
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

      const lastMotion =
        reading.pir === 'DETECTED' ? reading.timestamp : state.stats.lastMotionTime;

      return {
        currentReading: reading,
        history: newHistory,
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

  setConnectionMode: (mode) =>
    set({
      connectionMode: mode,
    }),

  addSerialLog: (rawText, type = 'data') =>
    set((state) => {
      const entry: SerialLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
        rawText,
        type,
      };
      return {
        serialLogs: [entry, ...state.serialLogs].slice(0, MAX_SERIAL_LOGS),
      };
    }),

  clearLogs: () => set({ serialLogs: [] }),

  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  resetStats: () => set({ stats: initialStats, history: [] }),
}));
