export type PirState = 'DETECTED' | 'CLEAR';

export interface SensorReading {
  timestamp: string;          // Formatted time e.g. "12:30:15"
  raw?: Record<string, any>;  // Raw dynamic payload from Firebase RTDB
  pir: PirState;
  ldrRaw: number;             // Inverted analog value: 0 - 4095
  lightPercent: number;       // 0.0 - 100.0%
  temperature: number;        // Celsius
  humidity: number;           // %
  hasDhtError?: boolean;
}

export type ConnectionStatus = 'CONNECTED' | 'CONNECTING' | 'DISCONNECTED' | 'ERROR';

export interface TelemetryLogEntry {
  id: string;
  timestamp: string;
  rawText: string;
  type: 'info' | 'data' | 'error';
}

// For backwards compatibility if imported elsewhere
export type SerialLogEntry = TelemetryLogEntry;

export interface SystemStats {
  totalReadings: number;
  uptimeSeconds: number;
  lastMotionTime: string | null;
  avgTemperature: number;
  avgHumidity: number;
  maxTemperature: number;
  minTemperature: number;
}

export interface HardwareConfig {
  pirPin: number;
  ldrPin: number;
  dhtPin: number;
  dhtType: string;
  baudRate: number;
  intervalMs: number;
  firebasePath?: string;
}
