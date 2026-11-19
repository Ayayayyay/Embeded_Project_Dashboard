import { useEffect, useCallback, useState } from 'react';
import { ref, onValue, off } from 'firebase/database';
import { db } from '../firebase';
import { useSensorStore } from '../store/sensorStore';
import { FIREBASE_NODE_PATH } from '../constants/sensor.constants';
import { Node01Data } from '../types/telemetry';

export function useSensorData(nodePath: string = FIREBASE_NODE_PATH) {
  const store = useSensorStore();
  const [subscriptionKey, setSubscriptionKey] = useState<number>(0);

  const setConnectionStatus = useSensorStore((s) => s.setConnectionStatus);
  const addReadingFromNode = useSensorStore((s) => s.addReadingFromNode);
  const addTelemetryLog = useSensorStore((s) => s.addTelemetryLog);

  const reconnect = useCallback(() => {
    setConnectionStatus('CONNECTING', null);
    addTelemetryLog(`Reconnecting to Firebase path "/${nodePath}"...`, 'info');
    setSubscriptionKey((prev) => prev + 1);
  }, [nodePath, setConnectionStatus, addTelemetryLog]);

  // Firebase Realtime Database subscription (dynamically listening to nodePath)
  useEffect(() => {
    setConnectionStatus('CONNECTING', null);
    addTelemetryLog(`Connecting to Firebase node: /${nodePath}`, 'info');
    const nodeRef = ref(db, nodePath);

    const unsubscribe = onValue(
      nodeRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const rawData = snapshot.val() as Node01Data;
          addReadingFromNode(rawData);
        } else {
          setConnectionStatus('CONNECTING', null);
          addTelemetryLog(
            `Connected to Firebase. Path "/${nodePath}" has no active data yet. Waiting for ESP32...`,
            'info'
          );
        }
      },
      (error) => {
        console.error('Firebase RTDB error:', error);
        setConnectionStatus('ERROR', error.message);
        addTelemetryLog(`[Firebase ERROR] ${error.message}`, 'error');
      }
    );

    return () => {
      off(nodeRef);
      unsubscribe();
    };
  }, [subscriptionKey, nodePath, setConnectionStatus, addReadingFromNode, addTelemetryLog]);

  // Session uptime timer
  useEffect(() => {
    const timer = setInterval(() => {
      if (store.connectionStatus === 'CONNECTED' && !store.isPaused) {
        useSensorStore.setState((s) => ({
          stats: {
            ...s.stats,
            uptimeSeconds: s.stats.uptimeSeconds + 1,
          },
        }));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [store.connectionStatus, store.isPaused]);

  return {
    ...store,
    reconnect,
  };
}
