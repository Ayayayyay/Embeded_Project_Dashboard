import { useEffect } from 'react';
import { useSensorStore } from '../store/sensorStore';
import { useSimulator } from './useSimulator';
import { useWebSerial } from './useWebSerial';
import { ESP32_HARDWARE_CONFIG } from '../constants/sensor.constants';

export function useSensorData() {
  const store = useSensorStore();
  const serial = useWebSerial({ baudRate: ESP32_HARDWARE_CONFIG.baudRate });

  // Activate simulator if in SIMULATOR mode
  useSimulator();

  // Keep track of uptime ticker
  useEffect(() => {
    const timer = setInterval(() => {
      if (store.connectionMode !== 'DISCONNECTED' && !store.isPaused) {
        useSensorStore.setState((s) => ({
          stats: {
            ...s.stats,
            uptimeSeconds: s.stats.uptimeSeconds + 1,
          },
        }));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [store.connectionMode, store.isPaused]);

  return {
    ...store,
    serial,
  };
}
