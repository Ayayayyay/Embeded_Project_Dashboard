import { SensorReading, HardwareConfig } from '@/lib/types/types';
import { ESP32_HARDWARE_CONFIG } from '@/lib/constants/sensor.constants';
import { generateMockReading } from '@/lib/helpers/serialParser';

/**
 * Service API simulating or proxying sensor data endpoint
 */
export const sensorApi = {
  /**
   * Fetch current live sensor reading snapshot
   */
  async getCurrentReading(): Promise<SensorReading> {
    // In actual production deployment, this can fetch from REST endpoint /api/sensors/current
    return generateMockReading();
  },

  /**
   * Fetch hardware configuration (Pins, baud rate, sensor types)
   */
  async getHardwareConfig(): Promise<HardwareConfig> {
    return Promise.resolve(ESP32_HARDWARE_CONFIG);
  },

  /**
   * Send a calibration command to sensors or reset baseline
   */
  async calibrateSensors(): Promise<{ success: boolean; message: string; timestamp: string }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: 'Sensors recalibrated successfully (LDR ADC zeroed, DHT refreshed)',
          timestamp: new Date().toLocaleTimeString(),
        });
      }, 500);
    });
  },

  /**
   * Export sensor logs or telemetry
   */
  async exportTelemetry(data: SensorReading[]): Promise<Blob> {
    const jsonStr = JSON.stringify(data, null, 2);
    return new Blob([jsonStr], { type: 'application/json' });
  },
};
