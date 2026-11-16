export interface Node01Data {
  pir: number;          // 0 = ปกติ, 1 = ตรวจพบการเคลื่อนไหว
  ldr_raw: number;      // ค่าแสงดิบ 0 - 4095
  ldr_percent: number;  // เปอร์เซ็นต์ความสว่าง 0.0 - 100.0
  temp: number;         // อุณหภูมิ (°C)
  hum: number;          // ความชื้น (%)
}