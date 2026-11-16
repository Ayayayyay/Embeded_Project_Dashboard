import { useEffect, useRef } from 'react';
import { useSensorStore } from '../store/sensorStore';
import { generateMockReading } from '../helpers/serialParser';

export function useSimulator() {
  const {
    connectionMode,
    currentReading,
    addReading,
    addSerialLog,
    isPaused,
  } = useSensorStore();

  const prevReadingRef = useRef(currentReading);
  prevReadingRef.current = currentReading;

  useEffect(() => {
    if (connectionMode !== 'SIMULATOR') return;

    // Emit initial reading right away if empty
    if (!prevReadingRef.current) {
      const initial = generateMockReading();
      addReading(initial);
      const logLine = `PIR: ${initial.pir} | LDR: ${initial.ldrRaw} (${initial.lightPercent.toFixed(1)}%) | Temp: ${initial.temperature.toFixed(2)} °C | Humidity: ${initial.humidity.toFixed(2)} %`;
      addSerialLog(logLine, 'data');
    }

    const intervalId = setInterval(() => {
      if (isPaused) return;

      const reading = generateMockReading(prevReadingRef.current);
      addReading(reading);

      // Recreate the exact string emitted by the Arduino code:
      // Serial.printf("PIR: %s | LDR: %d (%.1f%%) | Temp: %.2f °C | Humidity: %.2f %%\n", ...)
      const logLine = `PIR: ${reading.pir} | LDR: ${reading.ldrRaw} (${reading.lightPercent.toFixed(1)}%) | Temp: ${reading.temperature.toFixed(2)} °C | Humidity: ${reading.humidity.toFixed(2)} %`;
      addSerialLog(logLine, 'data');
    }, 2000);

    return () => clearInterval(intervalId);
  }, [connectionMode, isPaused, addReading, addSerialLog]);
}
