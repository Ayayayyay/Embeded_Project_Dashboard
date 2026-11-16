import { SensorReading, PirState } from '../types/types';

/**
 * Parses a line from ESP32 Serial output:
 * "PIR: DETECTED | LDR: 2048 (50.0%) | Temp: 28.50 °C | Humidity: 65.00 %"
 * or "PIR: CLEAR | LDR: 3200 (78.1%) | Temp: 27.00 °C | Humidity: 60.00 %"
 */
export function parseSerialLine(line: string): SensorReading | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // Check for DHT error line
  if (trimmed.includes('[ERROR]') || trimmed.includes('Failed to read from DHT11')) {
    return {
      timestamp: new Date().toLocaleTimeString(),
      pir: 'CLEAR',
      ldrRaw: 0,
      lightPercent: 0,
      temperature: 0,
      humidity: 0,
      hasDhtError: true,
    };
  }

  // Regex pattern matching:
  // PIR: (DETECTED|CLEAR) | LDR: (\d+) \(([0-9.]+)%\) | Temp: ([0-9.-]+) °?C | Humidity: ([0-9.-]+) %
  const regex = /PIR:\s*(DETECTED|CLEAR)\s*\|\s*LDR:\s*(\d+)\s*\(([0-9.]+)%\)\s*\|\s*Temp:\s*([0-9.-]+)\s*°?C\s*\|\s*Humidity:\s*([0-9.-]+)\s*%/i;
  const match = trimmed.match(regex);

  if (!match) return null;

  const pir = match[1].toUpperCase() as PirState;
  const ldrRaw = parseInt(match[2], 10);
  const lightPercent = parseFloat(match[3]);
  const temperature = parseFloat(match[4]);
  const humidity = parseFloat(match[5]);

  return {
    timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    pir,
    ldrRaw: isNaN(ldrRaw) ? 0 : ldrRaw,
    lightPercent: isNaN(lightPercent) ? 0 : lightPercent,
    temperature: isNaN(temperature) ? 0 : temperature,
    humidity: isNaN(humidity) ? 0 : humidity,
    hasDhtError: false,
  };
}

/**
 * Generates realistic mock sensor reading matching the ESP32 output behavior
 */
export function generateMockReading(prevReading?: SensorReading | null): SensorReading {
  const now = new Date();
  const timestamp = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // Simulate slight natural fluctuations
  const baseTemp = prevReading ? prevReading.temperature : 27.5;
  const tempDelta = (Math.random() - 0.5) * 0.4;
  const temperature = Math.min(38, Math.max(20, +(baseTemp + tempDelta).toFixed(2)));

  const baseHum = prevReading ? prevReading.humidity : 62.0;
  const humDelta = (Math.random() - 0.5) * 1.0;
  const humidity = Math.min(95, Math.max(30, +(baseHum + humDelta).toFixed(2)));

  // LDR analog value 0-4095
  const baseLdr = prevReading ? prevReading.ldrRaw : 2100;
  const ldrDelta = Math.floor((Math.random() - 0.5) * 120);
  const ldrRaw = Math.min(4095, Math.max(0, baseLdr + ldrDelta));
  const lightPercent = +((ldrRaw / 4095.0) * 100.0).toFixed(1);

  // PIR motion: 25% chance of DETECTED, or stay detected for brief bursts
  const pir: PirState = Math.random() < 0.25 ? 'DETECTED' : 'CLEAR';

  return {
    timestamp,
    pir,
    ldrRaw,
    lightPercent,
    temperature,
    humidity,
    hasDhtError: false,
  };
}
