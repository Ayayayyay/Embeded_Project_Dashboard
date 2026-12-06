export type GatewayTemplateType = 'standard' | 'turret-node' | 'blank';

export interface GatewayConfig {
  id: string;               // e.g. 'gw-01', 'gw-02'
  name: string;             // e.g. 'ESP32 Gateway 01 - Main Station'
  shortName: string;        // e.g. 'Gateway 01'
  nodeId: string;           // 'Node_01', 'Node_02'
  firebasePath: string;     // 'live_status/Node_01', 'live_status/Node_02'
  status: 'online' | 'offline' | 'standby';
  model: string;            // 'ESP32-WROOM-32D'
  firmware: string;         // 'CEDT-v1.2.0'
  macAddress: string;       // '24:6F:28:B0:9C:A4'
  ipAddress?: string;       // '192.168.1.104'
  sensorsCount: number;     // 4 (PIR, LDR, Temp, Hum)
  description: string;
  template: GatewayTemplateType; // 'standard' or 'blank'
}
