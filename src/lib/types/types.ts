export type PirState = 'DETECTED' | 'CLEAR';

export interface SensorReading {
  timestamp: string;          // ISO string or formatted time e.g. "21:30:15"
  pir: PirState;
  ldrRaw: number;             // Inverted analog value: 0 - 4095
  lightPercent: number;       // 0.0 - 100.0%
  temperature: number;        // Celsius
  humidity: number;           // %
  hasDhtError?: boolean;
}

export type ConnectionMode = 'DISCONNECTED' | 'SERIAL' | 'SIMULATOR';

export interface SerialLogEntry {
  id: string;
  timestamp: string;
  rawText: string;
  type: 'info' | 'data' | 'error';
}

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
}
