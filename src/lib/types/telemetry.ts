export interface Node01Data {
  pir: number;          // 0 = ปกติ, 1 = ตรวจพบการเคลื่อนไหว
  ldr_raw: number;      // ค่าแสงดิบ 0 - 4095
  ldr_percent: number;  // เปอร์เซ็นต์ความสว่าง 0.0 - 100.0
  temp: number;         // อุณหภูมิ (°C)
  hum: number;          // ความชื้น (%)
}

export interface Node02Decision {
  is_safe: boolean;
  reason: string;
  safety_status: string;
  should_work: boolean;
}

export interface Node02Ina219 {
  bus_voltage_v: number;
  current_ma: number;
  power_mw: number;
}

export interface Node02Sensors {
  distance_cm: number; // VL53L0X distance (-1 = out of range / error)
  ina219: Node02Ina219;
}

export interface Node02Turret {
  laser_on: boolean;
  pan_deg: number;
  state: string;
  tilt_deg: number;
}

export interface Node02Data {
  decision: Node02Decision;
  sensors: Node02Sensors;
  turret: Node02Turret;
  uptime_sec: number;
}

export interface Node02Reading {
  timestamp: string;
  decision: Node02Decision;
  distanceCm: number;
  isDistanceValid: boolean;
  ina219: Node02Ina219;
  turret: Node02Turret;
  uptimeSec: number;
  raw?: Record<string, any>;
}

export interface Node02Stats {
  totalReadings: number;
  avgVoltageV: number;
  avgCurrentMa: number;
  avgPowerMw: number;
  peakPowerMw: number;
  minDistanceCm: number | null;
  maxDistanceCm: number | null;
}
