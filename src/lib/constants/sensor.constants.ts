import { HardwareConfig } from '../types/types';

export const FIREBASE_NODE_PATH = 'live_status/Node_01';

export const ESP32_HARDWARE_CONFIG: HardwareConfig = {
  pirPin: 27,
  ldrPin: 32,
  dhtPin: 18,
  dhtType: 'DHT11',
  baudRate: 115200,
  intervalMs: 2000,
  firebasePath: `/${FIREBASE_NODE_PATH}`,
};

export const SENSOR_THRESHOLDS = {
  TEMP_HIGH_ALERT: 35.0, // °C
  TEMP_LOW_ALERT: 15.0,  // °C
  HUMIDITY_HIGH_ALERT: 80.0, // %
  HUMIDITY_LOW_ALERT: 30.0,  // %
  LIGHT_DARK_LEVEL: 25.0,    // %
  LIGHT_BRIGHT_LEVEL: 75.0,  // %
};

export const MAX_HISTORY_POINTS = 30; // 30 points * 2s = 1 minute live window
export const MAX_TELEMETRY_LOGS = 100;
