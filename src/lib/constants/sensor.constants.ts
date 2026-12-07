import { HardwareConfig } from '../types/types';
import { GatewayConfig } from '../types/gateway';

export const FIREBASE_NODE_PATH = 'live_status/Node_01';
export const FIREBASE_NODE02_PATH = 'live_status/Node_02';

export const DEFAULT_GATEWAYS: GatewayConfig[] = [
  {
    id: 'gw-01',
    name: 'Environment Sensor Node (Node_01)',
    shortName: 'Node_01',
    nodeId: 'Node_01',
    firebasePath: 'live_status/Node_01',
    status: 'online',
    model: 'ESP32-WROOM-32D',
    firmware: 'CEDT-ENV-v1.2.0',
    macAddress: '24:6F:28:B0:9C:A4',
    ipAddress: '192.168.1.104',
    sensorsCount: 4,
    description: 'Environmental & motion telemetry node with DHT11, LDR, and PIR sensors.',
    template: 'standard',
  },
  {
    id: 'gw-02',
    name: 'Turret & Power Node (Node_02)',
    shortName: 'Node_02',
    nodeId: 'Node_02',
    firebasePath: 'live_status/Node_02',
    status: 'online',
    model: 'ESP32-WROOM-32D',
    firmware: 'CEDT-TURRET-v1.0.0',
    macAddress: '30:AE:A4:07:0F:18',
    ipAddress: '192.168.1.105',
    sensorsCount: 4,
    description: 'Pan/Tilt laser turret actuator with INA219 power monitor, VL53L0X ToF distance sensor, and safety interlock.',
    template: 'turret-node',
  },
];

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
